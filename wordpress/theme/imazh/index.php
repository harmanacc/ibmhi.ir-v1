<?php get_header(); ?>
<div class="wrap contentPage">
<div class="crumb"><a href="<?= esc_url(home_url('/')) ?>">خانه</a>
<?php if(is_single()||is_archive()): ?><a href="<?= esc_url(imazh_url(31)) ?>"> / دانشنامه</a><?php endif; ?></div>
<?php if(is_singular()): while(have_posts()):the_post();
    $slot=(int)get_post_meta(get_the_ID(),'_imazh_slot',true);
    $profile=in_array($slot,[16,17,18,19,20,21,22,27,28],true) && has_post_thumbnail();
    $wide=in_array($slot,[2,3,4,5,7,8,9,10,12,30],true);
?>
<h1><bdi><?php the_title(); ?></bdi></h1>
<?php if($slot===9)imazh_services();
if($slot===2 || $slot===10){
    $query=new WP_Query($slot===2?['post_type'=>'post','posts_per_page'=>-1]:['post_type'=>'page','post__in'=>array_map('imazh_id',[24,23,25]),'orderby'=>'post__in']);
    echo '<div class="grid cards">';
    foreach($query->posts as $entry)imazh_card($entry->ID);
    echo '</div>';
    if($slot===10)imazh_latest(60,-1);
}
if($profile){echo '<div class="profile">';the_post_thumbnail('medium_large',['class'=>'portrait']);} ?>
<article class="<?= $wide?'wide':'prose' ?>" <?= $slot===11?'lang="en" dir="ltr"':'' ?>>
<?php if(is_single()): ?><small><?= esc_html(imazh_date(get_the_ID())) ?></small>
<?php the_post_thumbnail('large',['class'=>'cover']);endif;
if(in_array($slot,[23,24,25],true))echo '<div class="notice">اطلاعات این دوره مربوط به زمان برگزاری آن است. برای اطلاع از دوره بعد با ایماژ تماس بگیرید.</div>';
the_content();
if(in_array($slot,[13,14,170,171,9,23,24,25],true)): ?>
<div class="inline"><a class="btn" href="<?= esc_url(imazh_url(8)) ?>#request">درخواست مشاوره</a><a class="text" href="<?= esc_url(imazh_url(15)) ?>">کاتالوگ محصولات</a></div>
<?php endif;
if(in_array($slot,[27,29],true))echo '<p>در صورت باز نشدن پیوند، فایل را از <a href="mailto:info@ibmhi.ir">ایماژ</a> بخواهید.</p>';
if(is_single()){the_tags('<div class="inline">','','</div>');if(comments_open()||get_comments_number())comments_template();}
?></article>
<?php if($profile)echo '</div>'; endwhile; else: ?>
<h1><?= esc_html(is_search()?'نتایج جستجو برای «'.get_search_query(false).'»':(is_home()?'دانشنامه':(is_404()?'صفحه پیدا نشد':wp_strip_all_tags(get_the_archive_title())))) ?></h1>
<div class="inline"><?php foreach([59,60,61] as $i): ?><a class="text" href="<?= esc_url(imazh_url($i)) ?>"><?= esc_html(get_cat_name(imazh_id($i))) ?></a><?php endforeach; ?></div>
<div class="grid cards"><?php while(have_posts()):the_post();imazh_card(get_the_ID());endwhile; ?></div>
<?php if(!have_posts()&&!is_404())echo '<p>مطلبی پیدا نشد.</p>';
the_posts_pagination(['prev_text'=>'قبلی','next_text'=>'بعدی']);endif; ?>
</div>
<?php get_footer(); ?>
