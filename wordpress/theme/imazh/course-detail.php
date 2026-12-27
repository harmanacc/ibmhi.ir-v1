<?php
defined('ABSPATH')||exit;
$details=get_post_meta(get_the_ID(),'_imazh_course',true);
$past=$details['state']==='past';
$contact=add_query_arg('course',get_the_ID(),imazh_url(8)).'#request';
?>
<div class="courseDetail">
<aside>
    <small><?= $past?'برگزار شده':'پذیرش درخواست' ?></small>
    <dl><?php foreach(imazh_course_fields() as $key=>$title):if(empty($details[$key]))continue; ?>
    <dt><?= esc_html($title) ?></dt><dd><?= esc_html($details[$key]) ?></dd>
    <?php endforeach; ?></dl>
    <a class="btn" href="<?= esc_url($contact) ?>"><?= $past?'اطلاع از دوره بعد':'درخواست شرکت در دوره' ?></a>
</aside>
<article class="prose"><?php if($past): ?><p class="archiveNote">این کارگاه به پایان رسیده است. تاریخ‌ها و هزینه‌های زیر مربوط به همین دوره‌اند.</p><?php endif;the_content(); ?></article>
</div>
