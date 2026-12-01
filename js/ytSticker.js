// ==UserScript==
// @name         YouTube Sticky Left-Top Player
// @namespace    http://tampermonkey.net/
// @version      1.0
// @description  捲動瀏覽留言時將 YouTube 左上角影片播放區固定不動
// @match        https://www.youtube.com/*
// @grant        none
// ==/UserScript==

(function () {
    'use strict';

    const TOP_BAR_HEIGHT = 56; // YouTube 頂部導覽列高度 (px)
    let observer = null;

    function updateStickyLayout() {
        const flexy = document.querySelector('ytd-watch-flexy');
        const player = document.querySelector('ytd-watch-flexy #player.ytd-watch-flexy');
        const below = document.querySelector('ytd-watch-flexy #below.ytd-watch-flexy');

        if (!flexy || !player || !below) return;

        // 僅在一般模式（非全螢幕、非劇院模式、雙欄寬螢幕版面）啟用固定效果
        const isFullscreen = flexy.hasAttribute('fullscreen');
        const isTheater = flexy.hasAttribute('theater');
        const isTwoColumns = flexy.hasAttribute('is-two-columns_');

        if (isFullscreen || isTheater || !isTwoColumns) {
            player.style.position = '';
            player.style.top = '';
            player.style.zIndex = '';
            player.style.width = '';
            below.style.marginTop = '';
            return;
        }

        const rect = below.getBoundingClientRect();
        const playerHeight = player.offsetHeight;

        if (playerHeight > 0 && rect.width > 0) {
            player.style.position = 'fixed';
            player.style.top = `${TOP_BAR_HEIGHT}px`;
            player.style.width = `${rect.width}px`;
            player.style.zIndex = '500';
            below.style.marginTop = `${playerHeight + 12}px`;
        }
    }

    function init() {
        updateStickyLayout();
        window.addEventListener('resize', updateStickyLayout);

        const flexy = document.querySelector('ytd-watch-flexy');
        if (flexy && !observer) {
            observer = new MutationObserver(updateStickyLayout);
            observer.observe(flexy, {
                attributes: true,
                attributeFilter: ['theater', 'fullscreen', 'is-two-columns_']
            });
        }
    }

    // 支援 YouTube 單頁應用 (SPA) 換頁事件
    window.addEventListener('yt-navigate-finish', () => {
        setTimeout(init, 300);
    });

    setInterval(updateStickyLayout, 1000);
    init();
})();
