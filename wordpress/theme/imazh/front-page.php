<?php get_header(); ?>
<section class="hero">
        <div class="wrap frontispiece">
        <div class="intro">
          <h1>
            انستیتو مغز <span>ایماژ</span>
          </h1>
          <p>در ایماژ، با بررسی امواج مغزی و آزمون‌های شناختی، توجه، حافظه و یادگیری کودکان و بزرگسالان را ارزیابی می‌کنیم.</p>
          <div class="actions">
            <a class="btn" href="<?= esc_url(imazh_url(8)) ?>#request">
              <svg
                aria-hidden="true"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                stroke="currentColor"
                stroke-width="1.6"
                fill="none"
                stroke-linejoin="round"
                stroke-linecap="round"
              >
                <path d="M9 19H5l-3 3V9q0-6 6-6h8q6 0 6 6v4q0 6-6 6h-3M6 11h3l2-4 2 8 2-4h3" />
              </svg>
              درخواست مشاوره
            </a>
            <a class="more" href="<?= esc_url(imazh_url(26)) ?>">
              آشنایی با ایماژ
            </a>
          </div>
        </div>
        <?php $art=esc_url(get_template_directory_uri()); ?>
        <img class="mind" src="<?= $art ?>/mind-1080.webp"
             srcset="<?= $art ?>/mind-520.webp 520w, <?= $art ?>/mind-1080.webp 1080w"
             sizes="(max-width: 740px) min(66vw, 300px), min(41vw, 560px)"
             alt="" width="1080" height="1080" fetchpriority="high" loading="eager">
    </div>
</section>
<?php get_template_part('journey'); ?>
<section class="wrap block serviceBlock">
    <div>
        <h2>خدمات ایماژ</h2>
        <a class="more" href="<?= esc_url(imazh_url(15)) ?>">کاتالوگ محصولات</a>
    </div>
    <?php imazh_services(); ?>
</section>
<section class="feature">
    <div class="wrap split">
        <div>
            <small>پژوهش در ایماژ</small>
            <h2>پایگاه داده مغز کودکان ایرانی</h2>
            <p>داده‌های نوار مغزی و عملکرد شناختی ۱۰۰ کودک ۶ تا ۱۱ ساله برای پژوهشگران علوم اعصاب در دسترس است.</p>
            <a class="more" href="<?= esc_url(imazh_url(11)) ?>">دسترسی به داده‌ها</a>
        </div>
        <img class="studyArt" src="<?= $art ?>/research-820.webp" width="820" height="820" loading="lazy" alt="">
    </div>
</section>
<?php while(have_posts()): the_post(); the_content(); endwhile;
foreach([61,60,59] as $slot) imazh_latest($slot,$slot===59?4:3);
get_footer();
