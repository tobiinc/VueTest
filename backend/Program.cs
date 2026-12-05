using System.Net;
using System.Net.Http.Json;
using System.Text.Json;

var builder = WebApplication.CreateBuilder(args);
builder.WebHost.UseUrls("http://localhost:3002");
builder.Services.AddHttpClient("mock", client =>
{
    client.BaseAddress = new Uri(builder.Configuration["MockApiUrl"] ?? "http://localhost:3001/");
    client.Timeout = TimeSpan.FromSeconds(10);
});
var app = builder.Build();

app.MapGet("/api/meters", async (HttpContext context, IHttpClientFactory factory) =>
{
    var energyType = context.Request.Query["energyType"].ToString();
    if (energyType.Length > 0 && energyType is not ("gas" or "strom"))
        return ApiError.BadRequest("energyType", "Bitte Gas oder Strom auswählen.");

    var path = "api/meters" + (energyType.Length > 0 ? $"?energyType={energyType}" : "");
    return await Proxy.Get(factory.CreateClient("mock"), path);
});

app.MapGet("/api/meters/{id:int}/readings", async (int id, IHttpClientFactory factory) =>
{
    if (id <= 0) return ApiError.BadRequest("id", "Ungültige Zähler-ID.");
    return await Proxy.Get(factory.CreateClient("mock"), $"api/meters/{id}/readings");
});

app.MapPost("/api/meters/{id:int}/readings", async (int id, HttpContext context, IHttpClientFactory factory) =>
{
    if (id <= 0) return ApiError.BadRequest("id", "Ungültige Zähler-ID.");

    ReadingInput? input;
    try
    {
        input = await context.Request.ReadFromJsonAsync<ReadingInput>();
    }
    catch (JsonException)
    {
        return ApiError.BadRequest("value", "Bitte einen gültigen Zählerstand senden.");
    }
    catch (BadHttpRequestException)
    {
        return ApiError.BadRequest("value", "Bitte einen gültigen Zählerstand senden.");
    }

    if (input?.Value is not double value || !double.IsFinite(value) || value < 0 || value > 999999999)
        return ApiError.BadRequest("value", "Der Zählerstand muss zwischen 0 und 999.999.999 liegen.");

    var client = factory.CreateClient("mock");
    try
    {
        using var meterResponse = await client.GetAsync($"api/meters/{id}");
        if (!meterResponse.IsSuccessStatusCode)
            return Proxy.Failure(meterResponse);

        using var readingsResponse = await client.GetAsync($"api/meters/{id}/readings");
        if (!readingsResponse.IsSuccessStatusCode)
            return Proxy.Failure(readingsResponse);

        var readings = await readingsResponse.Content.ReadFromJsonAsync<List<Reading>>();
        if (readings is null) return ApiError.Upstream();
        var latest = readings.OrderByDescending(reading => reading.ReadAt).ThenByDescending(reading => reading.Id).FirstOrDefault();
        if (latest is not null && value < latest.Value)
            return ApiError.BadRequest("value", "Der neue Zählerstand darf nicht kleiner als der letzte sein.");

        using var postResponse = await client.PostAsJsonAsync($"api/meters/{id}/readings", new { value });
        if (!postResponse.IsSuccessStatusCode)
            return Proxy.Failure(postResponse);

        return Results.Content(await postResponse.Content.ReadAsStringAsync(), "application/json", statusCode: (int)postResponse.StatusCode);
    }
    catch (HttpRequestException)
    {
        return ApiError.Upstream();
    }
    catch (TaskCanceledException)
    {
        return ApiError.Upstream();
    }
    catch (JsonException)
    {
        return ApiError.Upstream();
    }
});

app.Run();

public partial class Program { }

public sealed record ReadingInput(double? Value);
public sealed record Reading(int Id, double Value, string ReadAt);

public static class ApiError
{
    public static IResult BadRequest(string field, string message) =>
        Results.Json(new { error = "VALIDATION_ERROR", field, message }, statusCode: 400);

    public static IResult Upstream() =>
        Results.Json(new { error = "SERVICE_UNAVAILABLE", message = "Der Dienst ist vorübergehend nicht erreichbar." }, statusCode: 503);
}

public static class Proxy
{
    public static async Task<IResult> Get(HttpClient client, string path)
    {
        try
        {
            using var response = await client.GetAsync(path);
            if (!response.IsSuccessStatusCode) return Failure(response);
            return Results.Content(await response.Content.ReadAsStringAsync(), "application/json", statusCode: (int)response.StatusCode);
        }
        catch (HttpRequestException)
        {
            return ApiError.Upstream();
        }
        catch (TaskCanceledException)
        {
            return ApiError.Upstream();
        }
    }

    public static IResult Failure(HttpResponseMessage response)
    {
        if (response.StatusCode == HttpStatusCode.NotFound)
            return Results.Json(new { error = "NOT_FOUND", message = "Zähler nicht gefunden." }, statusCode: 404);
        if (response.StatusCode == HttpStatusCode.BadRequest)
            return Results.Json(new { error = "VALIDATION_ERROR", message = "Die Anfrage wurde abgelehnt." }, statusCode: 400);
        return ApiError.Upstream();
    }
}
