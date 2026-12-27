<?php
defined('ABSPATH')||exit;
$items=get_posts(['post_type'=>'page','meta_key'=>'_imazh_course','numberposts'=>-1,'orderby'=>'date ID','order'=>'DESC']);
?>
<div class="courseNav"><a href="#calendar">کارگاه‌ها</a><a href="#free">دوره‌های رایگان</a><a href="<?= esc_url(imazh_url(61)) ?>">گزارش رویدادها</a></div>
<section id="calendar">
<?php foreach(['open'=>'کارگاه‌های پیش رو','past'=>'کارگاه‌های برگزارشده'] as $status=>$heading):
    $shown=false;
    foreach($items as $item):
        $details=get_post_meta($item->ID,'_imazh_course',true);
        if($details['state']!==$status)continue;
        if(!$shown){echo '<h2>'.$heading.'</h2>';$shown=true;} ?>
    <a class="courseLine" href="<?= esc_url(get_permalink($item)) ?>">
        <strong><?= esc_html($details['when']) ?></strong>
        <div><h3><?= esc_html($item->post_title) ?></h3><p><?= esc_html($details['teacher']) ?></p></div>
        <span><?= esc_html($details['where']) ?></span>
        <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M25 14H4m9-9-9 9 9 9"/></svg>
    </a>
    <?php endforeach;endforeach; ?>
</section>
<div id="free"><?php imazh_latest(60,-1); ?></div>
