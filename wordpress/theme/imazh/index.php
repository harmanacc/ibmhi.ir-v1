<?php get_header(); ?>
<div class="wrap contentPage">
<div class="crumb"><a href="<?= esc_url(home_url('/')) ?>">خانه</a>
<?php if(is_single()||is_archive()): ?><a href="<?= esc_url(imazh_url(31)) ?>"> / دانشنامه</a><?php endif;
if(is_singular('page') && get_post_meta(get_queried_object_id(),'_imazh_course',true)): ?><a href="<?= esc_url(imazh_url(10)) ?>"> / دوره‌ها</a><?php endif; ?></div>
<?php if(is_singular()): while(have_posts()):the_post();
    $slot=(int)get_post_meta(get_the_ID(),'_imazh_slot',true);
    $profile=in_array($slot,[16,17,18,19,20,21,22,27,28],true) && has_post_thumbnail();
    $wide=in_array($slot,[2,3,4,5,7,8,9,10,12,30],true);
?>
<?php if(is_single()): ?><div class="storyMeta"><?php the_category(' · '); ?>　<?= esc_html(imazh_date(get_the_ID())) ?></div><?php endif; ?>
<h1><bdi><?php the_title(); ?></bdi></h1>
<?php if($slot===9)imazh_services();
if(function_exists('imazh_course_fields') && get_post_meta(get_the_ID(),'_imazh_course',true)){get_template_part('course-detail');continue;}
if($slot===10)get_template_part('courses');
if($slot===2){
    $query=new WP_Query(['post_type'=>'post','posts_per_page'=>-1]);
    echo '<div class="grid cards">';
    foreach($query->posts as $entry)imazh_card($entry->ID);
    echo '</div>';

}
if($profile){echo '<div class="profile">';the_post_thumbnail('medium_large',['class'=>'portrait']);} ?>
<article class="<?= $wide?'wide':'prose' ?>" <?= $slot===11?'lang="en" dir="ltr"':'' ?>>
<?php if(is_single() && has_post_thumbnail()): ?><a data-enlarge href="<?= esc_url(get_the_post_thumbnail_url(null,'full')) ?>"><?php the_post_thumbnail('large',['class'=>'cover']); ?></a><?php endif;
the_content();
if(in_array($slot,[13,14,170,171,9],true)): ?>
<div class="inline"><a class="btn" href="<?= esc_url(imazh_url(8)) ?>#request">درخواست مشاوره</a><a class="text" href="<?= esc_url(imazh_url(15)) ?>">کاتالوگ محصولات</a></div>
<?php endif;
if(in_array($slot,[27,29],true))echo '<p>در صورت باز نشدن پیوند، فایل را از <a href="mailto:info@ibmhi.ir">ایماژ</a> بخواهید.</p>';
if(is_single()){the_tags('<div class="inline">','','</div>');if(comments_open()||get_comments_number())comments_template();}
?></article>
<?php if($profile)echo '</div>'; endwhile; else: ?>
<h1><?= esc_html(is_search()?'نتایج جستجو برای «'.get_search_query(false).'»':(is_home()?'دانشنامه':(is_404()?'صفحه پیدا نشد':wp_strip_all_tags(get_the_archive_title())))) ?></h1>
<div class="inline"><?php foreach([59,60,61] as $i): ?><a class="text" href="<?= esc_url(imazh_url($i)) ?>"><?= esc_html(get_cat_name(imazh_id($i))) ?></a><?php endforeach; ?></div>
<?php if(is_404()||!have_posts()): ?><p>موضوع دیگری را جستجو کنید یا به <a class="text" href="<?= esc_url(home_url('/')) ?>">صفحه نخست</a> برگردید.</p><?php get_search_form();endif; ?>
<div class="grid cards"><?php while(have_posts()):the_post();imazh_card(get_the_ID());endwhile; ?></div>
<?php
the_posts_pagination(['prev_text'=>'قبلی','next_text'=>'بعدی']);endif; ?>
</div>
<?php get_footer(); ?>
