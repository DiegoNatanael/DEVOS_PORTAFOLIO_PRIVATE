// js/main.js — App orchestrator using Component architecture

window.Portfolio = {};
const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Store component instances
const App = {
    components: {},

    init() {
        this.initLenis();
        this.initLoader().then(() => {
            this.initComponents();
            this.initGlobalFeatures();

            // Final Refresh after everything is mounted
            window.addEventListener('load', () => {
                ScrollTrigger.refresh();
            });

            // Double check refresh for delayed content
            setTimeout(() => {
                ScrollTrigger.refresh();
            }, 500);
        });
    },

    initLenis() {
        window.lenis = new Lenis({
            duration: 1.2,
            easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
            wheelMultiplier: 1,
            touchMultiplier: 2,
            infinite: false,
        });

        window.lenis.on('scroll', ScrollTrigger.update);

        gsap.ticker.add((time) => {
            window.lenis.raf(time * 1000);
        });

        gsap.ticker.lagSmoothing(0);
    },

    async initLoader() {
        const loader = document.getElementById('loader');
        if (!loader) return Promise.resolve();

        return new Promise((resolve) => {
            const letters = loader.querySelectorAll('.loader-text span');
            const tl = gsap.timeline({
                onComplete: () => {
                    loader.classList.add('done');
                    setTimeout(() => {
                        loader.remove();
                        resolve();
                    }, 600);
                }
            });

            tl.to(letters, {
                opacity: 1,
                y: 0,
                duration: 0.4,
                stagger: 0.05,
                ease: 'power3.out'
            })
                .to({}, { duration: 0.4 })
                .to(letters, {
                    opacity: 0,
                    y: -20,
                    duration: 0.3,
                    stagger: 0.03,
                    ease: 'power2.in'
                });
        });
    },

    initComponents() {
        this.components.hero = new HeroComponent('#hero');
        this.components.hero.init();

        this.components.about = new AboutComponent('.about');
        this.components.about.init();

        this.components.timeline = new TimelineComponent('#timeline');
        this.components.timeline.init();

        this.components.sections = new SectionsComponent('#metricSection');
        this.components.sections.init();

        this.components.pendulum = new PendulumComponent('#pendulumProject');
        this.components.pendulum.init();

        this.components.contact = new ContactComponent('#contactSection');
        this.components.contact.init();
    },

    initGlobalFeatures() {
        this.initScrollIndicator();
        this.initNavigation();
    },

    initScrollIndicator() {
        const indicator = document.getElementById('scrollIndicator');
        if (!indicator) return;

        ScrollTrigger.create({
            trigger: '#hero',
            start: 'top top',
            end: 'bottom top',
            onLeave: () => indicator.classList.add('hidden'),
            onEnterBack: () => indicator.classList.remove('hidden')
        });
    },

    initNavigation() {
        const navActions = {
            '.nav-tl': () => window.scrollTo({ top: 0, behavior: 'smooth' }),
            '.nav-tr': () => document.querySelector('.about-wrapper')?.scrollIntoView({ behavior: 'smooth' }),
            '.nav-bl': () => document.querySelector('#projectsSection')?.scrollIntoView({ behavior: 'smooth' }),
            '.nav-br': () => document.querySelector('#contactSection')?.scrollIntoView({ behavior: 'smooth' })
        };

        Object.entries(navActions).forEach(([selector, handler]) => {
            const el = document.querySelector(selector);
            if (el) el.addEventListener('click', handler);
        });
    }
};

// Start the app
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => App.init());
} else {
    App.init();
}