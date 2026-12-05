using System.Net;
using System.Net.Http.Json;
using System.Text;
using System.Text.Json;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.AspNetCore.TestHost;
using Xunit;

public sealed class ProxyTests
{
    [Fact]
    public async Task GetMetersRejectsUnsupportedEnergyType()
    {
        using var handler = new StubHandler();
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/meters?energyType=wasser");
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("VALIDATION_ERROR", error.GetProperty("error").GetString());
        Assert.Empty(handler.Requests);
    }

    [Fact]
    public async Task GetMetersForwardsTheEnergyTypeToTheUpstream()
    {
        using var handler = new StubHandler(_ => JsonResponse(HttpStatusCode.OK, "[]"));
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/meters?energyType=gas");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Single(handler.Requests);
        Assert.Equal("api/meters?energyType=gas", handler.Requests[0].RequestUri!.PathAndQuery.TrimStart('/'));
    }

    [Fact]
    public async Task GetReadingsMapsAnUpstreamUnavailableResponse()
    {
        using var handler = new StubHandler(_ => JsonResponse(HttpStatusCode.ServiceUnavailable, "{}"));
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/meters/3/readings");
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.ServiceUnavailable, response.StatusCode);
        Assert.Equal("SERVICE_UNAVAILABLE", error.GetProperty("error").GetString());
    }

    [Fact]
    public async Task GetReadingsRejectsNonPositiveMeterIds()
    {
        using var handler = new StubHandler();
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.GetAsync("/api/meters/0/readings");
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("id", error.GetProperty("field").GetString());
        Assert.Empty(handler.Requests);
    }

    [Fact]
    public async Task PostRejectsNegativeValuesBeforeCallingTheUpstream()
    {
        using var handler = new StubHandler();
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.PostAsJsonAsync("/api/meters/1/readings", new { value = -1 });
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Equal("value", error.GetProperty("field").GetString());
        Assert.Empty(handler.Requests);
    }

    [Fact]
    public async Task PostRejectsAReadingBelowTheLatestValue()
    {
        using var handler = new StubHandler(
            _ => JsonResponse(HttpStatusCode.OK, "{\"id\":1}"),
            _ => JsonResponse(HttpStatusCode.OK, "[{\"id\":1,\"value\":10,\"readAt\":\"2026-01-01\"}]"));
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.PostAsJsonAsync("/api/meters/1/readings", new { value = 9 });
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        Assert.Contains("nicht kleiner", error.GetProperty("message").GetString());
        Assert.Equal(2, handler.Requests.Count);
    }

    [Fact]
    public async Task PostForwardsAValidReadingAndReturnsTheUpstreamResponse()
    {
        using var handler = new StubHandler(
            _ => JsonResponse(HttpStatusCode.OK, "{\"id\":1}"),
            _ => JsonResponse(HttpStatusCode.OK, "[{\"id\":1,\"value\":10,\"readAt\":\"2026-01-01\"}]"),
            _ => JsonResponse(HttpStatusCode.Created, "{\"id\":2,\"value\":12,\"readAt\":\"2026-01-02\"}"));
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.PostAsJsonAsync("/api/meters/1/readings", new { value = 12 });
        var body = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        Assert.Contains("\"value\":12", body);
        Assert.Equal(3, handler.Requests.Count);
        Assert.Equal(HttpMethod.Post, handler.Requests[2].Method);
    }

    [Fact]
    public async Task PostMapsAnUpstreamNotFoundResponse()
    {
        using var handler = new StubHandler(_ => JsonResponse(HttpStatusCode.NotFound, "{}"));
        using var factory = CreateFactory(handler);
        using var client = factory.CreateClient();

        using var response = await client.PostAsJsonAsync("/api/meters/1/readings", new { value = 12 });
        var error = await response.Content.ReadFromJsonAsync<JsonElement>();

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("NOT_FOUND", error.GetProperty("error").GetString());
    }

    private static TestAppFactory CreateFactory(StubHandler handler) => new(handler);

    private static HttpResponseMessage JsonResponse(HttpStatusCode statusCode, string body) =>
        new(statusCode)
        {
            Content = new StringContent(body, Encoding.UTF8, "application/json"),
        };
}

public sealed class TestAppFactory(StubHandler handler) : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseSetting("MockApiUrl", "http://mock/");
        builder.ConfigureTestServices(services =>
            services.AddHttpClient("mock")
                .ConfigurePrimaryHttpMessageHandler(() => handler));
    }
}

public sealed class StubHandler(params Func<HttpRequestMessage, HttpResponseMessage>[] responses) : HttpMessageHandler
{
    private readonly Queue<Func<HttpRequestMessage, HttpResponseMessage>> responseQueue = new(responses);

    public List<HttpRequestMessage> Requests { get; } = [];

    protected override Task<HttpResponseMessage> SendAsync(
        HttpRequestMessage request,
        CancellationToken cancellationToken)
    {
        Requests.Add(request);
        var response = responseQueue.Count > 0
            ? responseQueue.Dequeue()(request)
            : new HttpResponseMessage(HttpStatusCode.OK)
            {
                Content = new StringContent("{}", Encoding.UTF8, "application/json"),
            };
        return Task.FromResult(response);
    }
}
