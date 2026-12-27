<?php
if(!defined('WP_CLI')||!WP_CLI)exit;
foreach([
    25=>['۲۲ و ۲۳ شهریور ۱۴۰۳','تهران، انستیتو مغز ایماژ','دکتر داود نوده‌ئی'],
    24=>['۷ تا ۹ شهریور ۱۴۰۳','تهران، انستیتو مغز ایماژ','دکتر محمد علی نظری و دکتر حانیه سلطانی'],
    23=>['۳ تا ۵ و ۱۰ تا ۱۱ مرداد ۱۴۰۳','حضوری در ایماژ و آنلاین','پروفسور محمد علی نظری، پروفسور یوری کروپوتف و همکاران']
] as $slot=>[$when,$where,$teacher]){
    $id=imazh_id($slot);
    if($id && !metadata_exists('post',$id,'_imazh_course'))add_post_meta($id,'_imazh_course',compact('when','where','teacher')+['state'=>'past'],true);
}
