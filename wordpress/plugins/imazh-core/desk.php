<?php
defined('ABSPATH')||exit;
add_action('login_enqueue_scripts',function(){
    if(get_stylesheet()!=='imazh')return;
    wp_enqueue_style('imazh-login-font',get_stylesheet_directory_uri().'/font.css');
    wp_enqueue_style('imazh-login',plugins_url('login.css',__FILE__),[],filemtime(__DIR__.'/login.css'));
    wp_add_inline_style('imazh-login','body.login #login h1 a{background-image:url("'.esc_url(get_stylesheet_directory_uri().'/logo.png').'")}');
});
add_filter('login_headerurl',static fn()=>home_url('/'));
add_filter('login_headertext',static fn()=>get_bloginfo('name'));

function imazh_workspace(){
    return (get_current_screen()->id??'')==='dashboard' && !isset($_GET['classic']) && current_user_can('edit_posts');
}
add_filter('admin_body_class',static fn($classes)=>$classes.(imazh_workspace()?' imazh-workspace':''));
function imazh_number($n){
    return strtr((string)$n,array_combine(range(0,9),preg_split('//u','۰۱۲۳۴۵۶۷۸۹',-1,PREG_SPLIT_NO_EMPTY)));
}
function imazh_desk_icon($path){
    echo '<svg aria-hidden="true" width="26" height="26" viewBox="0 0 28 28" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'.esc_attr($path).'"/></svg>';
}
add_action('in_admin_header',function(){
    if(!imazh_workspace())return;
    $me=wp_get_current_user();
    $editor=current_user_can('edit_others_posts');
    $articles=new WP_Query(['post_type'=>'post','post_status'=>['publish','draft','pending','future'],'posts_per_page'=>5,'orderby'=>'modified','author'=>$editor?0:$me->ID,'ignore_sticky_posts'=>true,'no_found_rows'=>true]);
    $drafts=$editor?wp_count_posts('post','readable')->draft:count_user_posts($me->ID,'post',true);
    $stats=[];
    if(current_user_can('manage_options')){
        $requests=new WP_Query(['post_type'=>'imazh_request','post_status'=>'private','posts_per_page'=>4,'meta_query'=>['relation'=>'OR',['key'=>'_imazh_status','compare'=>'NOT EXISTS'],['key'=>'_imazh_status','value'=>'انجام شده','compare'=>'!=']]]);
        $stats[]=['درخواست‌های باز',$requests->found_posts,'edit.php?post_type=imazh_request','M8 21H6q-3 0-3-3V7q0-3 3-3h16q3 0 3 3v11q0 3-3 3h-6l-6 4v-4M7 13h4l2-4 3 8 2-4h3'];
    }
    if(current_user_can('manage_woocommerce') && function_exists('wc_orders_count')){
        $stats[]=['سفارش در حال انجام',wc_orders_count('processing'),'admin.php?page=wc-orders&status=wc-processing','M3 8l11-5 11 5v12l-11 5-11-5zM3 8l11 5 11-5M14 13v12M8 6l11 5v5'];
    }
    $stats[]=$editor?['پیش‌نویس‌ها',$drafts,'edit.php?post_status=draft&post_type=post','M15 4H7q-3 0-3 3v14q0 3 3 3h14q3 0 3-3v-7M10 18l1-5L21 3q1-1 3 1t1 3L15 17zM19 5l4 4']:['نوشته‌های منتشرشده',$drafts,'edit.php?post_status=publish&author='.$me->ID,'M5 4h18v20H5zM9 10h10M9 15h10M9 20h5'];
    if(current_user_can('moderate_comments'))$stats[]=['دیدگاه در انتظار',wp_count_comments()->moderated,'edit-comments.php?comment_status=moderated','M4 18Q0 4 14 4t10 14q-3 6-13 4l-6 3 1-5zM9 11h10M9 15h6'];
    $shortcuts=[
        ['upload_files','media-new.php','بارگذاری رسانه','M4 16v5q0 3 3 3h14q3 0 3-3v-5M14 18V3m-6 6 6-6 6 6'],
        ['edit_pages','edit.php?post_type=page','ویرایش برگه‌ها','M8 3h13q2 0 2 2v15H8zM4 8v16h14M12 8h7M12 13h4'],
        ['edit_pages','post-new.php?post_type=page','ساخت دوره یا برگه','M3 7h22v17H3zM8 4v6M20 4v6M10 16h8m-4-4v8'],
        ['manage_options','edit.php?post_type=page&page=imazh-team','اعضای تیم','M18 10a5 5 0 1 1-10 0 5 5 0 1 1 10 0M4 24q0-6 9-6t9 6M21 6q5 5 0 8m1 3q4 1 4 5'],
        ['edit_products','edit.php?post_type=product','محصولات و قیمت‌ها','M4 4h11l10 10-11 11L4 15zM11 9a2 2 0 1 1-4 0 2 2 0 1 1 4 0']
    ]; ?>
    <section class="desk" dir="rtl" aria-label="مدیریت ایماژ">
        <header><div><span>انستیتو مغز ایماژ</span><h1><?= $me->first_name?'سلام، '.esc_html($me->first_name):'میز کار ایماژ' ?></h1></div>
        <svg viewBox="0 0 480 140" aria-hidden="true" fill="none" stroke="currentColor"><?php for($i=0;$i<24;$i++): ?><path d="M0 70 Q80 <?= 25+4*$i ?> 130 70 T250 70 Q310 <?= -55+8*$i ?> 360 70 T480 70"/><?php endfor; ?></svg>
        <a href="<?= esc_url(admin_url('post-new.php')) ?>">نوشته تازه <b>+</b></a></header>
        <div class="deskCounts"><?php foreach($stats as [$title,$count,$link,$path]): ?>
            <a href="<?= esc_url(admin_url($link)) ?>"><?php imazh_desk_icon($path); ?><strong><?= esc_html(imazh_number($count)) ?></strong><span><?= esc_html($title) ?></span></a>
        <?php endforeach; ?></div>
        <div class="deskColumns"><div class="deskBox"><h2>آخرین ویرایش‌ها<a href="<?= esc_url(admin_url('edit.php')) ?>">همه نوشته‌ها</a></h2>
        <?php foreach($articles->posts as $item): ?>
            <a class="deskRow" href="<?= esc_url(get_edit_post_link($item->ID)) ?>">
            <?= get_the_post_thumbnail($item,'thumbnail') ?>
            <div><strong><?= esc_html($item->post_title?:'بدون عنوان') ?></strong><span><?= esc_html(get_the_category($item->ID)[0]->name??'') ?> · <?= esc_html(imazh_number(human_time_diff(get_post_modified_time('U',true,$item),time()))) ?> پیش</span></div>
            <small><?= esc_html(get_post_status_object($item->post_status)->label) ?></small></a>
        <?php endforeach;if(!$articles->posts)echo '<p>هنوز نوشته‌ای ثبت نشده است.</p>'; ?>
        </div><div><div class="deskBox"><h2>دسترسی سریع</h2>
        <?php foreach($shortcuts as [$cap,$path,$title,$icon]):if(!current_user_can($cap))continue; ?>
            <a class="deskShortcut" href="<?= esc_url(admin_url($path)) ?>"><?php imazh_desk_icon($icon);echo esc_html($title); ?></a>
        <?php endforeach; ?></div>
        <?php if(isset($requests)): ?><div class="deskBox"><h2>پیگیری مشاوره<a href="<?= esc_url(admin_url('edit.php?post_type=imazh_request')) ?>">همه</a></h2>
        <?php foreach($requests->posts as $request): ?><a class="deskRow" href="<?= esc_url(get_edit_post_link($request->ID)) ?>"><strong><?= esc_html($request->post_title) ?></strong><small><?= esc_html(get_post_meta($request->ID,'_imazh_status',true)?:'تازه') ?></small></a><?php endforeach;
        if(!$requests->posts)echo '<p>درخواستی در انتظار پیگیری نیست.</p>'; ?></div><?php endif; ?>
        </div></div>
        <footer><h2>پیام‌های سیستم</h2><a href="<?= esc_url(admin_url('index.php?classic=1')) ?>">پیشخوان اصلی وردپرس</a></footer>
    </section>
<?php });
