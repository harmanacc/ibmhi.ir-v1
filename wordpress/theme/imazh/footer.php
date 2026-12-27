</main><footer class="siteFoot">
<div class="wrap columns">
<div><?php imazh_brand(); ?><p>تهران، خیابان کریمخان، خیابان ویلا، خیابان کلانتری، پلاک ۶۹</p>
<a href="tel:02188805278">۰۲۱۸۸۸۰۵۲۷۸</a> · <a href="mailto:info@ibmhi.ir">info@ibmhi.ir</a></div>
<?php foreach([[26,30,9,15,29,8],[31,11,61,10,60,2],[1,3,7,4]] as $group): ?><div>
<?php foreach($group as $i): ?><a href="<?= esc_url(imazh_url($i)) ?>"><?= esc_html(in_array($i,[61,60])?get_cat_name(imazh_id($i)):get_the_title(imazh_id($i))) ?></a><?php endforeach; ?>
</div><?php endforeach; ?>
</div>
<div class="wrap foot">© انستیتو مغز ایماژ <a href="https://instagram.com/image_brain_institude">اینستاگرام</a><a href="https://t.me/Image_Brain_Institute">تلگرام</a><a href="https://wa.me/989108101915">واتس‌اپ</a></div>
</footer><?php wp_footer(); ?></body></html>
