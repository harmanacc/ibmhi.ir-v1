<?php
defined('ABSPATH') || exit;
add_action('after_setup_theme',function(){
    foreach(['title-tag','post-thumbnails','automatic-feed-links','woocommerce','wc-product-gallery-lightbox','responsive-embeds','editor-styles'] as $feature) add_theme_support($feature);
    add_theme_support('html5',['search-form','comment-form','comment-list','gallery','caption','style','script']);
    register_nav_menu('primary','فهرست اصلی');
    add_editor_style(['font.css','editor.css']);
});
add_action('wp_enqueue_scripts',function(){
    $base=get_template_directory_uri();
    wp_enqueue_style('imazh-font', $base.'/font.css', [],'1');
    wp_enqueue_style('imazh',get_stylesheet_uri(),['imazh-font'],filemtime(get_stylesheet_directory().'/style.css'));
    wp_enqueue_script('imazh-nav',$base.'/nav.js',[],filemtime(__DIR__.'/nav.js'),true);
    if(is_front_page()) wp_enqueue_script('imazh-eeg',$base.'/signal.js',[],'1',true);
    if(is_singular() && comments_open() && get_option('thread_comments'))wp_enqueue_script('comment-reply');
});
function imazh_id($slot){return (int)(get_option('imazh_routes',[])[$slot]??0);}
function imazh_url($slot){
    if($slot===0)return home_url('/');
    $id=imazh_id($slot);
    if(!$id)return home_url('/');
    if(in_array($slot,[59,60,61],true))return get_category_link($id);
    return get_permalink($id)?:home_url('/');
}
function imazh_brand(){ ?>
<a class="brand" href="<?= esc_url(home_url('/')) ?>" aria-label="صفحه نخست ایماژ"><img width="48" height="48" src="<?= esc_url(get_template_directory_uri().'/logo.png') ?>" alt=""><span>ایماژ</span></a>
<?php }
function imazh_services(){
    $icons=require __DIR__.'/icons.php';
    echo '<div class="grid services">';
    foreach([13,14,170,171] as $i=>$slot){
        $summary=['چکاپ مغز و روان کودکان','چکاپ مغز و روان بزرگسالان','ارزیابی سلامت کارکنان سازمان','ارتقای عملکرد و درمان اختلالات'][$i]; ?>
        <a href="<?= esc_url(imazh_url($slot)) ?>"><svg class="art" viewBox="0 0 80 80" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="<?= esc_attr($icons[$i]) ?>"/></svg>
        <h3><?= esc_html(get_the_title(imazh_id($slot))) ?></h3><p><?= esc_html($summary) ?></p></a>
    <?php } echo '</div>';
}
function imazh_card($id){ ?>
<a href="<?= esc_url(get_permalink($id)) ?>"><?= get_the_post_thumbnail($id,'medium_large') ?>
<?php if(get_post_type($id)==='post'): ?><small><?= esc_html(get_the_category($id)[0]->name??'') ?>　<?= esc_html(imazh_date($id)) ?></small><?php endif; ?>
<h3><?= esc_html(get_the_title($id)) ?></h3></a>
<?php }
function imazh_date($id){
    $date=get_post_datetime($id);
    if(!$date)return '';
    if(class_exists('IntlDateFormatter')){
        $fmt=new IntlDateFormatter('fa_IR@calendar=persian',0,0,wp_timezone(),IntlDateFormatter::TRADITIONAL,'d MMMM yyyy');
        return $fmt->format($date);
    }
    return get_post_meta($id,'_imazh_date',true)?:get_the_date('j F Y',$id);
}
function imazh_latest($slot,$count){
    $cat=imazh_id($slot);
    if(!$cat)return;
    $items=get_posts(['category'=>$cat,'numberposts'=>$count,'post_status'=>'publish']);
    if(!$items)return; ?>
    <section class="wrap block"><div class="row"><h2><?= esc_html(get_cat_name($cat)) ?></h2><a href="<?= esc_url(imazh_url($slot)) ?>">مشاهده همه</a></div>
    <div class="grid cards"><?php foreach($items as $item)imazh_card($item->ID); ?></div></section>
<?php }
add_filter('use_default_gallery_style','__return_false');
add_filter('loop_shop_columns',static fn()=>3);
add_action('woocommerce_single_product_summary',function(){
    if(get_the_ID()===imazh_id(58))echo '<button type="button" class="text" data-save-book>ذخیره در علاقه‌مندی‌ها</button>';
},36);
add_action('template_redirect',function(){
    if(is_page() && in_array(get_queried_object_id(),[imazh_id(6),imazh_id(12)],true)){
        wp_safe_redirect(imazh_url(is_page(imazh_id(6))?26:4),301);exit;
    }
});
add_filter('wpseo_title',function($title){
    return is_front_page()?'انستیتو مغز ایماژ | علوم شناختی و سلامت مغز و روان':$title;
});
add_filter('wpseo_metadesc',function($description){
    return is_front_page()?'ارزیابی سلامت مغز و روان کودکان و بزرگسالان، خدمات نوروتراپی، پژوهش و آموزش علوم اعصاب در انستیتو مغز ایماژ تهران.':$description;
});

require_once __DIR__.'/store.php';
add_action('wp_enqueue_scripts',function(){
    wp_enqueue_style('imazh-finish',get_template_directory_uri().'/finish.css',['imazh'],filemtime(__DIR__.'/finish.css'));
},100);
function imazh_digits($value){
    return strtr((string)$value,array_combine(range(0,9),preg_split('//u','۰۱۲۳۴۵۶۷۸۹',-1,PREG_SPLIT_NO_EMPTY)));
}
function imazh_trace(){
    echo '<svg class="trace" aria-hidden="true" viewBox="0 0 640 180" fill="none" stroke="currentColor">';
    for($i=0;$i<22;$i++){
        $n=$i*3;
        echo '<path d="M-10 '.(100-$n).' Q80 '.(5+$n*2).' 170 96 T345 80 Q400 '.(150-$n*2).' 490 92 T660 '.(25+$n).'"/>';
    }
    echo '</svg>';
}
add_filter('get_the_archive_title_prefix','__return_empty_string');
add_filter('render_block_core/paragraph',static function($html){
    return trim(wp_strip_all_tags($html))==='\\'?'':$html;
});
