<section class="meter-reading-teaser">
  <h2 class="meter-reading-teaser__headline">$CMS_VALUE(st_headline)$</h2>
$CMS_IF(!st_text.isEmpty)$
  <div class="meter-reading-teaser__text"><p>$CMS_VALUE(st_text)$</p></div>
$CMS_END_IF$
  <div data-meter-reading-widget
       data-energy-type="$CMS_VALUE(st_energy_type.value)$"
       data-show-history="$CMS_IF(st_show_history.isEmpty)$false$CMS_ELSE$true$CMS_END_IF$"$CMS_IF(!st_success_message.isEmpty)$
       data-success-message="$CMS_VALUE(st_success_message)$"$CMS_END_IF$>
  </div>
</section>
