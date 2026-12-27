<?php
$routes=get_option('imazh_routes');
if(!$routes)WP_CLI::error('Import content first');
$menu=wp_get_nav_menu_object('فهرست اصلی');
if(!$menu){
    $menu_id=wp_create_nav_menu('فهرست اصلی');
    $links=[
        ['خانه',0,[]],['خدمات',9,[13,14,170,171]],['محصولات',1,[58,14,13,15,29,4,7,3]],
        ['دانشنامه',31,[59,61,11,2]],['دوره‌ها',10,[24,23,25,60]],['درباره ما',26,[30,26]],['تماس با ما',8,[]]
    ];
    foreach($links as [$title,$slot,$subs]){
        $parent=0;
        foreach(array_merge([$slot],$subs) as $n){
            $tax=in_array($n,[59,60,61]);
            $item=wp_update_nav_menu_item($menu_id,0,[
                'menu-item-title'=>$parent?($tax?get_cat_name($routes[$n]):get_the_title($routes[$n])):$title,
                'menu-item-type'=>$tax?'taxonomy':'post_type',
                'menu-item-object'=>$tax?'category':get_post_type($routes[$n]),
                'menu-item-object-id'=>$routes[$n],
                'menu-item-parent-id'=>$parent,'menu-item-status'=>'publish'
            ]);
            if(!$parent)$parent=$item;
        }
    }
}else $menu_id=$menu->term_id;
set_theme_mod('nav_menu_locations',['primary'=>$menu_id]);
flush_rewrite_rules(true);
