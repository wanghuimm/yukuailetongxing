// ========== 主JavaScript文件 ==========

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    // 初始化全屏滚动
    const fullPageScroll = new FullPageScroll();
    
    // 初始化课程介绍屏的交互
    initCourseSection();
    
    // 初始化导航栏交互
    initNavigation();
    
    // 初始化页脚交互
    initFooter();
    
    // 初始化简化版视频播放器
    initSimpleVideoPlayer();
    
    // 初始化课程报名屏
    initJoinSection();
    
    // 初始化其他交互组件
    initOtherComponents();
    
    // 添加视差效果的全局变量
    window.parallaxActive = false;
});

// 初始化简化版视频播放器
function initSimpleVideoPlayer() {
    // 视频弹窗元素
    const videoModal = document.getElementById('videoModal');
    const modalVideo = document.getElementById('modalVideo');
    const videoCloseBtn = videoModal.querySelector('.video-close-btn');
    
    if (!videoModal || !modalVideo) return;
    
    // 打开视频弹窗
    function openVideoModal(videoSrc) {
        if (modalVideo) {
            modalVideo.src = videoSrc;
            modalVideo.load();
        }
        
        videoModal.classList.add('show');
        document.body.style.overflow = 'hidden';
        
        // 自动播放视频
        setTimeout(() => {
            modalVideo.play().catch(e => {
                console.log('自动播放失败，需要用户交互:', e);
            });
        }, 300);
    }
    
    // 关闭视频弹窗
    function closeVideoModal() {
        if (modalVideo) {
            modalVideo.pause();
            modalVideo.currentTime = 0;
        }
        videoModal.classList.remove('show');
        document.body.style.overflow = '';
        
        // 退出全屏（如果有）
        if (document.fullscreenElement) {
            document.exitFullscreen();
        }
    }
    
    // 绑定事件
    
    // 首页播放按钮
    const heroPlayBtn = document.getElementById('heroPlayBtn');
    if (heroPlayBtn) {
        heroPlayBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openVideoModal('images/2025/promo.mp4');
        });
    }
    
    // 课程介绍屏播放按钮
    const coursePlayBtn = document.getElementById('coursePlayBtn');
    if (coursePlayBtn) {
        coursePlayBtn.addEventListener('click', function(e) {
            e.preventDefault();
            openVideoModal('images/2025/promo.mp4');
        });
    }
    
    // 关闭按钮
    if (videoCloseBtn) {
        videoCloseBtn.addEventListener('click', closeVideoModal);
    }
    
    // 点击遮罩层关闭
    videoModal.addEventListener('click', function(e) {
        if (e.target === videoModal) {
            closeVideoModal();
        }
    });
    
    // ESC键关闭
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape' && videoModal.classList.contains('show')) {
            closeVideoModal();
        }
    });
    
    // 点击视频本身可以暂停/播放（简化操作）
    modalVideo.addEventListener('click', function() {
        if (modalVideo.paused) {
            modalVideo.play();
        } else {
            modalVideo.pause();
        }
    });
}

// 初始化课程介绍屏的交互
function initCourseSection() {
    // 右上角切换按钮交互
    const tabContainer = document.querySelector('.tab-container');
    const tabItems = document.querySelectorAll('.tab-item');
    const tabIndicator = document.querySelector('.tab-indicator');
    
    if (tabItems.length > 0) {
        // 绑定点击事件
        tabItems.forEach(item => {
            item.addEventListener('click', function() {
                // 移除所有激活状态
                tabItems.forEach(i => i.classList.remove('active'));
                // 给当前点击项添加激活状态
                this.classList.add('active');
                // 移动蓝色指示条
                const index = this.getAttribute('data-index');
                const itemWidth = this.offsetWidth;
                if (index === '0') {
                    tabIndicator.style.left = '0';
                } else {
                    tabIndicator.style.left = itemWidth + 'px';
                }
                
                // 这里可以添加切换内容的逻辑
                console.log('切换到标签:', this.textContent.trim());
            });
        });
    }
    
    // 分页按钮交互 - 实现页面切换
    const pageBtns = document.querySelectorAll('.page-btn');
    const pageContents = document.querySelectorAll('.page-content');
    
    if (pageBtns.length > 0) {
        // 切换页面的函数
        function switchPage(pageNumber) {
            // 隐藏所有页面
            pageContents.forEach(content => {
                content.style.display = 'none';
            });
            
            // 显示选中的页面
            const selectedPage = document.querySelector(`.page-${pageNumber}`);
            if (selectedPage) {
                selectedPage.style.display = 'block';
                
                // 添加页面切换动画效果
                selectedPage.style.opacity = '0';
                selectedPage.style.transform = 'translateY(20px)';
                
                setTimeout(() => {
                    selectedPage.style.transition = 'all 0.5s ease';
                    selectedPage.style.opacity = '1';
                    selectedPage.style.transform = 'translateY(0)';
                }, 10);
            }
            
            // 更新分页按钮状态
            pageBtns.forEach(btn => {
                btn.classList.remove('active');
                if (btn.getAttribute('data-page') === pageNumber.toString()) {
                    btn.classList.add('active');
                }
            });
            
            // 切换对应的图片链接
            switchImageLinks(pageNumber);
            
            console.log(`切换到第${pageNumber}页`);
        }
        
        // 新增：切换图片链接的函数
        function switchImageLinks(pageNumber) {
            // 隐藏所有图片链接容器
            document.querySelectorAll('.page-image-links').forEach(container => {
                container.style.display = 'none';
            });
            
            // 显示当前分页的图片链接
            const currentLinks = document.querySelector(`.page-${pageNumber}-links`);
            if (currentLinks) {
                currentLinks.style.display = 'block';
                
                // 移除动画效果
                currentLinks.style.opacity = '1';
                currentLinks.style.transition = 'none';
            }
        }
        
        // 绑定分页按钮点击事件
        pageBtns.forEach(btn => {
            btn.addEventListener('click', function() {
                const page = this.getAttribute('data-page');
                switchPage(page);
            });
        });
        
        // 响应式调整指示条宽度和图片区域
        function adjustIndicatorForResponsive() {
            if (!tabContainer || !tabIndicator) return;
            
            const tabContainerWidth = tabContainer.offsetWidth;
            const halfWidth = tabContainerWidth / 2;
            
            // 设置指示条宽度为容器宽度的一半
            tabIndicator.style.width = halfWidth + 'px';
            
            // 调整激活状态指示条位置
            const activeTab = document.querySelector('.tab-item.active');
            if (activeTab) {
                const activeIndex = activeTab.getAttribute('data-index');
                if (activeIndex === '1') {
                    tabIndicator.style.left = halfWidth + 'px';
                } else {
                    tabIndicator.style.left = '0';
                }
            }
        }
        
        // 初始调整
        window.addEventListener('load', () => {
            adjustIndicatorForResponsive();
            // 默认显示第1页
            switchPage(1);
            // 显示第1页的图片链接
            switchImageLinks(1);
        });
        
        window.addEventListener('resize', adjustIndicatorForResponsive);
    }
}

// 初始化课程报名屏
function initJoinSection() {
    // 课程报名屏链接点击事件
    const joinLinks = document.querySelectorAll('.join-link');
    if (joinLinks.length > 0) {
        joinLinks.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                console.log('课程报名链接点击:', this.textContent);
                // 这里可以添加报名逻辑
                alert('课程报名功能开发中，敬请期待！');
            });
        });
    }
    
    // 卡片点击事件（取消悬停动画后，可以添加点击效果）
    const joinCards = document.querySelectorAll('.join-card');
    if (joinCards.length > 0) {
        joinCards.forEach(card => {
            card.addEventListener('click', function(e) {
                // 如果不是点击链接，则执行卡片点击效果
                if (!e.target.closest('.join-link')) {
                    // 添加点击反馈
                    card.style.transform = 'scale(0.98)';
                    card.style.backgroundColor = 'var(--color-active)';
                    
                    setTimeout(() => {
                        card.style.transform = '';
                        card.style.backgroundColor = '';
                    }, 300);
                    
                    console.log('课程卡片点击：', card.querySelector('h3').textContent);
                    
                    // 模拟打开报名表单
                    const courseType = card.querySelector('h3').textContent;
                    alert(`即将打开 ${courseType} 的报名表单`);
                }
            });
        });
    }
}

// 初始化导航栏交互
function initNavigation() {
    const nav = document.getElementById('globalNav');
    const hamburger = document.querySelector('.hamburger');
    const mobileNav = document.querySelector('.mobile-nav');
    const overlay = document.querySelector('.overlay');
    
    if (!nav || !hamburger || !mobileNav || !overlay) return;
    
    // 滚动事件监听
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            nav.classList.add('scrolled');
        } else {
            nav.classList.remove('scrolled');
        }
    });
    
    // 汉堡菜单点击事件
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        mobileNav.classList.toggle('active');
        overlay.classList.toggle('active');
    });
    
    // 遮罩层点击事件
    overlay.addEventListener('click', () => {
        hamburger.classList.remove('active');
        mobileNav.classList.remove('active');
        overlay.classList.remove('active');
    });
    
    // 语言切换器点击事件
    document.querySelectorAll('.lang-switcher a').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            
            // 移除所有active类
            document.querySelectorAll('.lang-switcher a').forEach(a => {
                a.classList.remove('active');
            });
            
            // 添加当前active类
            link.classList.add('active');
        });
    });
    
    // 初始状态
    if (window.scrollY > 50) {
        nav.classList.add('scrolled');
    }
}

// 初始化页脚交互
function initFooter() {
    // 政策链接点击事件
    document.querySelectorAll('.footer-policy-links a').forEach(link => {
        link.addEventListener('click', (e) => {
            // 如果是锚点链接，让全屏滚动处理
            const href = link.getAttribute('href');
            if (href && href.indexOf('#') === 0) {
                // 让全屏滚动控制器处理锚点链接
                return;
            }
            
            e.preventDefault();
            console.log('政策链接点击: ' + link.textContent);
            // 实际项目中这里应该处理页面跳转
        });
    });
    
    // 图片链接点击事件
    document.querySelectorAll('.footer-image-link').forEach(link => {
        link.addEventListener('click', (e) => {
            if (!link.querySelector('.footer-image').classList.contains('non-clickable')) {
                e.preventDefault();
                console.log('图片链接点击');
                // 实际项目中这里应该处理页面跳转
            }
        });
    });
}

// 初始化其他交互组件
function initOtherComponents() {
    // 添加滚动到顶部按钮
    const scrollToTopBtn = document.createElement('button');
    scrollToTopBtn.innerHTML = '↑';
    scrollToTopBtn.className = 'scroll-to-top';
    scrollToTopBtn.style.cssText = `
        position: fixed;
        bottom: 30px;
        right: 30px;
        width: 50px;
        height: 50px;
        border-radius: 50%;
        background-color: #4A90E2;
        color: white;
        border: none;
        font-size: 24px;
        cursor: pointer;
        opacity: 0;
        visibility: hidden;
        transition: all 0.3s ease;
        z-index: 999;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
    `;
    document.body.appendChild(scrollToTopBtn);
    
    // 显示/隐藏滚动到顶部按钮
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            scrollToTopBtn.style.opacity = '1';
            scrollToTopBtn.style.visibility = 'visible';
        } else {
            scrollToTopBtn.style.opacity = '0';
            scrollToTopBtn.style.visibility = 'hidden';
        }
    });
    
    // 滚动到顶部功能
    scrollToTopBtn.addEventListener('click', () => {
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
    });
}