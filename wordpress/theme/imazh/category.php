<?php
if(!is_category(imazh_id(61))){require __DIR__.'/index.php';return;}
get_header(); ?>
<div class="wrap contentPage events">
<nav class="crumb"><a href="<?= esc_url(home_url('/')) ?>">خانه</a> / <a href="<?= esc_url(imazh_url(31)) ?>">دانشنامه</a></nav>
<div class="row"><h1><?= esc_html(single_cat_title('',false)) ?></h1><a href="<?= esc_url(imazh_url(10)) ?>">مشاهده دوره‌ها</a></div>
<?php if(have_posts()&&!is_paged()):the_post(); ?>
<a class="eventLead" href="<?php the_permalink(); ?>">
    <?= get_the_post_thumbnail(null,'large',['loading'=>'eager']) ?>
    <div><small>تازه‌ترین گزارش　·　<?= esc_html(imazh_date(get_the_ID())) ?></small>
    <h2><?php the_title(); ?></h2>
    <span class="more">خواندن گزارش و مشاهده تصاویر</span></div>
</a>
<?php endif; ?>
<div class="eventList"><?php while(have_posts()):the_post(); ?>
<a href="<?php the_permalink(); ?>">
    <?php the_post_thumbnail('medium_large'); ?>
    <div><small><?= esc_html(imazh_date(get_the_ID())) ?></small><h3><?php the_title(); ?></h3></div>
</a>
<?php endwhile; ?></div>
<?php the_posts_pagination(['prev_text'=>'قبلی','next_text'=>'بعدی']); ?>
</div>
<?php get_footer(); ?>
