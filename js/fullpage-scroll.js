// ========== 全屏滚动控制器 ==========
class FullPageScroll {
    constructor() {
        // 核心元素
        this.scrollContainer = document.getElementById('scrollContainer');
        this.sections = document.querySelectorAll('.fullpage-section');
        this.navLinks = document.querySelectorAll('.nav-link');
        this.nav = document.getElementById('globalNav');
        this.footer = document.querySelector('.footer-section');
        
        // 状态变量
        this.currentSection = 0;
        this.isScrolling = false;
        this.scrollDelay = 1000; // 增加延迟以适应动画
        this.lastScrollTime = 0;
        this.scrollTimeout = null;
        this.scrollDirection = 'down'; // 记录滚动方向
        
        // 是否正在滚动到页脚（禁用全屏滚动）
        this.isScrollingToFooter = false;
        this.footerThreshold = 100; // 触发页脚滚动的阈值
        
        // 初始化
        this.init();
    }
    
    init() {
        // 设置初始活动状态
        this.updateActiveState(0);
        
        // 绑定事件监听器
        this.bindEvents();
        
        // 监听滚动事件
        this.scrollContainer.addEventListener('scroll', () => this.handleScroll());
        
        // 禁用页脚区域的全屏滚动
        this.disableFooterSnap();
        
        // 添加页面加载时的导航栏状态检查
        this.checkNavStateOnLoad();
        
        // 初始激活第一屏
        this.activateSection(0);
    }
    
    bindEvents() {
        // 导航链接点击事件
        this.navLinks.forEach(link => {
            link.addEventListener('click', (e) => this.handleNavClick(e, link));
        });
        
        // 鼠标滚轮事件（带节流）
        this.scrollContainer.addEventListener('wheel', (e) => this.handleWheel(e), { passive: false });
        
        // 键盘事件
        document.addEventListener('keydown', (e) => this.handleKeydown(e));
        
        // 页脚导航链接点击事件
        document.querySelectorAll('.footer-top-nav a').forEach(link => {
            link.addEventListener('click', (e) => this.handleFooterNavClick(e, link));
        });
        
        // 移动端导航链接点击事件
        document.querySelectorAll('.mobile-nav-links a').forEach(link => {
            link.addEventListener('click', (e) => this.handleMobileNavClick(e, link));
        });
    }
    
    // 新增：激活section的动画
    activateSection(index) {
        // 移除所有section的active类
        this.sections.forEach(section => {
            section.classList.remove('active');
        });
        
        // 给当前section添加active类
        this.sections[index].classList.add('active');
        
        // 初始化课程信息屏的视差效果
        if (index === 1) { // 课程信息屏是第二个section
            this.initParallaxEffect();
        } else {
            this.removeParallaxEffect();
        }
    }
    
    // 新增：初始化视差效果
    initParallaxEffect() {
        const productsSection = document.getElementById('products');
        if (!productsSection) return;
        
        const images = productsSection.querySelectorAll('.course-full-img');
        if (images.length < 2) return;
        
        // 添加视差容器
        images.forEach((img, index) => {
            const container = img.parentElement;
            if (!container.classList.contains('parallax-container')) {
                const parallaxContainer = document.createElement('div');
                parallaxContainer.className = 'parallax-container';
                container.insertBefore(parallaxContainer, img);
                parallaxContainer.appendChild(img);
            }
            
            // 添加视差类
            img.classList.add('parallax-item');
            if (index === 1) { // 第二张图片反向移动
                img.classList.add('reverse');
            }
        });
        
        // 绑定鼠标移动事件
        productsSection.addEventListener('mousemove', this.handleParallax.bind(this));
        productsSection.addEventListener('mouseleave', this.resetParallax.bind(this));
    }
    
    // 新增：处理视差效果
    handleParallax(e) {
        const productsSection = document.getElementById('products');
        if (!productsSection) return;
        
        const images = productsSection.querySelectorAll('.parallax-item');
        if (images.length < 2) return;
        
        // 获取鼠标在section中的相对位置
        const rect = productsSection.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        // 计算移动距离（只使用X轴）
        const moveDistance = 50; // 最大移动距离
        
        // 计算基于鼠标位置的偏移
        const xPercent = x / rect.width;
        const offset = (xPercent - 0.5) * 2 * moveDistance; // -50到50
        
        // 应用视差效果
        images.forEach((img, index) => {
            let finalOffset = offset;
            
            // 第二张图片反向移动
            if (index === 1) {
                finalOffset = -offset;
            }
            
            img.style.transform = `translateX(${finalOffset}px)`;
        });
    }
    
    // 新增：重置视差效果
    resetParallax() {
        const productsSection = document.getElementById('products');
        if (!productsSection) return;
        
        const images = productsSection.querySelectorAll('.parallax-item');
        images.forEach(img => {
            img.style.transform = 'translateX(0)';
        });
    }
    
    // 新增：移除视差效果
    removeParallaxEffect() {
        const productsSection = document.getElementById('products');
        if (!productsSection) return;
        
        // 移除事件监听器
        productsSection.removeEventListener('mousemove', this.handleParallax);
        productsSection.removeEventListener('mouseleave', this.resetParallax);
        
        // 重置图片位置
        const images = productsSection.querySelectorAll('.parallax-item');
        images.forEach(img => {
            img.style.transform = 'translateX(0)';
        });
    }
    
    // 新增：页面加载时检查导航栏状态
    checkNavStateOnLoad() {
        const scrollTop = this.scrollContainer.scrollTop;
        const windowHeight = window.innerHeight;
        const containerHeight = this.scrollContainer.scrollHeight;
        
        // 检查是否在页脚区域
        if (scrollTop + windowHeight >= containerHeight - this.footerThreshold) {
            this.nav.classList.add('scrolled');
        } else if (scrollTop === 0) {
            this.nav.classList.remove('scrolled');
        } else {
            this.nav.classList.add('scrolled');
        }
    }
    
    handleNavClick(e, link) {
        // 跳过非锚点链接
        const href = link.getAttribute('href');
        if (!href || href.indexOf('#') !== 0) return;
        
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            const sectionIndex = Array.from(this.sections).indexOf(targetSection);
            this.scrollDirection = sectionIndex > this.currentSection ? 'down' : 'up';
            this.scrollToSection(sectionIndex);
            
            // 移动端点击后关闭菜单
            if (window.innerWidth <= 768) {
                const hamburger = document.querySelector('.hamburger');
                const mobileNav = document.querySelector('.mobile-nav');
                const overlay = document.querySelector('.overlay');
                
                if (hamburger && hamburger.classList.contains('active')) {
                    hamburger.classList.remove('active');
                    mobileNav.classList.remove('active');
                    overlay.classList.remove('active');
                }
            }
        }
    }
    
    handleMobileNavClick(e, link) {
        // 跳过非锚点链接
        const href = link.getAttribute('href');
        if (!href || href.indexOf('#') !== 0) return;
        
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            const sectionIndex = Array.from(this.sections).indexOf(targetSection);
            this.scrollDirection = sectionIndex > this.currentSection ? 'down' : 'up';
            this.scrollToSection(sectionIndex);
            
            // 关闭移动端菜单
            const hamburger = document.querySelector('.hamburger');
            const mobileNav = document.querySelector('.mobile-nav');
            const overlay = document.querySelector('.overlay');
            
            if (hamburger && hamburger.classList.contains('active')) {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
                overlay.classList.remove('active');
            }
        }
    }
    
    handleFooterNavClick(e, link) {
        // 跳过非锚点链接
        const href = link.getAttribute('href');
        if (!href || href.indexOf('#') !== 0) return;
        
        e.preventDefault();
        const targetId = href.substring(1);
        const targetSection = document.getElementById(targetId);
        
        if (targetSection) {
            const sectionIndex = Array.from(this.sections).indexOf(targetSection);
            this.scrollDirection = sectionIndex > this.currentSection ? 'down' : 'up';
            this.scrollToSection(sectionIndex);
        }
    }
    
    handleWheel(e) {
        const now = Date.now();
        if (this.isScrolling || now - this.lastScrollTime < this.scrollDelay) return;
        
        // 防止滚动到页脚后立即向上滚动时的冲突
        if (this.isScrollingToFooter && e.deltaY < 0) {
            // 向上滚动，从页脚返回最后一个section
            this.scrollDirection = 'up';
            this.scrollToSection(this.sections.length - 1);
            this.isScrollingToFooter = false;
            this.scrollContainer.style.scrollSnapType = 'y mandatory';
            e.preventDefault();
            return;
        }
        
        // 正常滚动逻辑
        this.lastScrollTime = now;
        
        // 检测滚轮方向
        const delta = Math.sign(e.deltaY);
        
        // 检查是否在最后一个section
        const isLastSection = this.currentSection === this.sections.length - 1;
        
        if (delta > 0) {
            // 向下滚动
            this.scrollDirection = 'down';
            if (isLastSection) {
                // 如果已经在最后一个section，检查是否接近底部
                const scrollTop = this.scrollContainer.scrollTop;
                const windowHeight = window.innerHeight;
                const containerHeight = this.scrollContainer.scrollHeight;
                
                // 如果已经接近底部，则滚动到页脚
                if (scrollTop + windowHeight >= containerHeight - this.footerThreshold) {
                    this.scrollToFooter();
                } else {
                    // 否则正常滚动到下一个section
                    this.scrollToSection(this.currentSection + 1);
                }
            } else {
                this.scrollToSection(this.currentSection + 1);
            }
        } else {
            // 向上滚动
            this.scrollDirection = 'up';
            // 如果正在页脚区域，需要先滚动回最后一个section
            if (this.isScrollingToFooter) {
                this.scrollToSection(this.sections.length - 1);
                this.isScrollingToFooter = false;
                this.scrollContainer.style.scrollSnapType = 'y mandatory';
            } else {
                this.scrollToSection(this.currentSection - 1);
            }
        }
        
        e.preventDefault();
    }
    
    handleKeydown(e) {
        // 如果正在滚动到页脚，则禁用全屏滚动
        if (this.isScrollingToFooter) return;
        
        // ESC键关闭移动端菜单
        if (e.key === 'Escape' && window.innerWidth <= 768) {
            const hamburger = document.querySelector('.hamburger');
            const mobileNav = document.querySelector('.mobile-nav');
            const overlay = document.querySelector('.overlay');
            
            if (hamburger && hamburger.classList.contains('active')) {
                hamburger.classList.remove('active');
                mobileNav.classList.remove('active');
                overlay.classList.remove('active');
                return;
            }
        }
        
        // 空格键、PageDown、向下箭头 - 向下滚动
        if (e.key === ' ' || e.key === 'PageDown' || e.key === 'ArrowDown') {
            e.preventDefault();
            const isLastSection = this.currentSection === this.sections.length - 1;
            this.scrollDirection = 'down';
            if (isLastSection) {
                this.scrollToFooter();
            } else {
                this.scrollToSection(this.currentSection + 1);
            }
        }
        // PageUp、向上箭头 - 向上滚动
        else if (e.key === 'PageUp' || e.key === 'ArrowUp') {
            e.preventDefault();
            this.scrollDirection = 'up';
            this.scrollToSection(this.currentSection - 1);
        }
        // Home键 - 滚动到第一页
        else if (e.key === 'Home') {
            e.preventDefault();
            this.scrollDirection = 'down';
            this.scrollToSection(0);
        }
        // End键 - 滚动到最后一页
        else if (e.key === 'End') {
            e.preventDefault();
            this.scrollDirection = 'up';
            this.scrollToSection(this.sections.length - 1);
        }
    }
    
    scrollToSection(index) {
        // 边界检查
        index = Math.max(0, Math.min(index, this.sections.length - 1));
        
        // 如果已经在目标section，直接返回
        if (index === this.currentSection || this.isScrolling) return;
        
        // 确保启用全屏滚动
        this.isScrollingToFooter = false;
        this.scrollContainer.style.scrollSnapType = 'y mandatory';
        
        this.isScrolling = true;
        
        // 添加滚动方向类
        this.scrollContainer.classList.remove('scroll-down', 'scroll-up');
        this.scrollContainer.classList.add(`scroll-${this.scrollDirection}`);
        
        // 移除当前section的active类
        this.sections[this.currentSection].classList.remove('active');
        
        this.currentSection = index;
        
        // 使用scrollIntoView实现平滑滚动
        this.sections[index].scrollIntoView({
            behavior: 'smooth',
            block: 'start'
        });
        
        // 激活新的section
        setTimeout(() => {
            this.activateSection(index);
        }, 300);
        
        // 更新活动状态
        this.updateActiveSection(index);
        
        // 滚动完成后重置标志和方向类
        setTimeout(() => {
            this.isScrolling = false;
            this.scrollContainer.classList.remove('scroll-down', 'scroll-up');
        }, this.scrollDelay);
    }
    
    scrollToFooter() {
        // 禁用全屏滚动效果
        this.isScrollingToFooter = true;
        this.scrollContainer.style.scrollSnapType = 'none';
        
        // 计算滚动容器的总高度
        const scrollContainerHeight = this.scrollContainer.scrollHeight;
        const windowHeight = window.innerHeight;
        
        // 平滑滚动到页脚（滚动到滚动容器的底部）
        this.scrollContainer.scrollTo({
            top: scrollContainerHeight - windowHeight + 1, // +1确保完全离开最后一个section
            behavior: 'smooth'
        });
        
        // 更新导航栏状态
        this.nav.classList.add('scrolled');
        
        // 更新导航链接状态
        this.updateNavActiveState(''); // 清除所有导航激活状态
        
        // 移除最后一个section的active类
        this.sections[this.sections.length - 1].classList.remove('active');
    }
    
    updateActiveSection(index) {
        // 更新导航链接
        const currentSectionId = this.sections[index].id;
        this.updateNavActiveState(currentSectionId);
        
        // 更新导航栏样式
        this.updateNavStyle(index);
    }
    
    updateNavActiveState(sectionId) {
        // 如果sectionId为空，清除所有激活状态
        if (!sectionId) {
            this.navLinks.forEach(link => {
                if (link.getAttribute('href') && link.getAttribute('href').indexOf('#') === 0) {
                    link.classList.remove('active');
                }
            });
            
            const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
            mobileLinks.forEach(link => {
                if (link.getAttribute('href') && link.getAttribute('href').indexOf('#') === 0) {
                    link.classList.remove('active');
                }
            });
            return;
        }
        
        // 更新桌面端导航链接
        this.navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${sectionId}`) {
                link.classList.add('active');
            } else if (href && href.indexOf('#') === 0) {
                link.classList.remove('active');
            }
        });
        
        // 更新移动端导航链接
        const mobileLinks = document.querySelectorAll('.mobile-nav-links a');
        mobileLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href === `#${sectionId}`) {
                link.classList.add('active');
            } else if (href && href.indexOf('#') === 0) {
                link.classList.remove('active');
            }
        });
    }
    
    updateNavStyle(index) {
        // 根据当前section更新导航栏样式
        if (index === 0) {
            this.nav.classList.remove('scrolled');
        } else {
            this.nav.classList.add('scrolled');
        }
    }
    
    handleScroll() {
        if (this.isScrolling) return;
        
        // 使用requestAnimationFrame节流
        if (this.scrollTimeout) {
            cancelAnimationFrame(this.scrollTimeout);
        }
        
        this.scrollTimeout = requestAnimationFrame(() => {
            const scrollTop = this.scrollContainer.scrollTop;
            const windowHeight = window.innerHeight;
            const containerHeight = this.scrollContainer.scrollHeight;
            
            // 检查是否滚动到页脚区域
            const isAtFooter = scrollTop + windowHeight >= containerHeight - this.footerThreshold;
            
            if (isAtFooter) {
                // 滚动到页脚区域，禁用全屏滚动
                if (!this.isScrollingToFooter) {
                    this.isScrollingToFooter = true;
                    this.scrollContainer.style.scrollSnapType = 'none';
                    
                    // 更新导航栏为滚动状态，但不清除激活状态
                    this.nav.classList.add('scrolled');
                    
                    // 移除最后一个section的active类
                    this.sections[this.sections.length - 1].classList.remove('active');
                }
            } else {
                // 不在页脚区域
                if (this.isScrollingToFooter) {
                    // 如果从页脚区域向上滚动，需要重置状态
                    this.isScrollingToFooter = false;
                    this.scrollContainer.style.scrollSnapType = 'y mandatory';
                }
                
                // 计算当前section
                let currentIndex = 0;
                let minDistance = Number.MAX_VALUE;
                
                this.sections.forEach((section, index) => {
                    const sectionTop = section.offsetTop;
                    const distance = Math.abs(scrollTop - sectionTop);
                    
                    if (distance < minDistance) {
                        minDistance = distance;
                        currentIndex = index;
                    }
                });
                
                if (currentIndex !== this.currentSection) {
                    this.currentSection = currentIndex;
                    this.updateActiveSection(currentIndex);
                    this.activateSection(currentIndex);
                }
                
                // 更新导航栏样式
                this.updateNavStyle(currentIndex);
            }
        });
    }
    
    updateActiveState(index) {
        this.updateActiveSection(index);
    }
    
    disableFooterSnap() {
        // 监听滚动到底部时，禁用snap效果
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.isScrollingToFooter = true;
                    this.scrollContainer.style.scrollSnapType = 'none';
                    
                    // 更新导航栏状态
                    this.nav.classList.add('scrolled');
                    
                    // 移除最后一个section的active类
                    this.sections[this.sections.length - 1].classList.remove('active');
                }
            });
        }, {
            threshold: 0.1
        });
        
        // 观察页脚元素
        if (this.footer) {
            observer.observe(this.footer);
        }
    }
}

// 导出FullPageScroll类
window.FullPageScroll = FullPageScroll;