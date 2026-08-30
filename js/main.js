        // Typewriter effect
        const roles = ['Associate DevOps Engineer', 'kubectl Enthusiast', 'Cloud Infrastructure Builder', 'GitOps & ArgoCD', 'Linux Tinkerer', 'Containerization Nerd'];
        let roleIndex = 0;
        let charIndex = 0;
        let isDeleting = false;
        const typewriterEl = document.getElementById('typewriter');

        function typeWriter() {
            if (!typewriterEl) return;
            const current = roles[roleIndex];
            if (isDeleting) {
                typewriterEl.textContent = current.substring(0, charIndex - 1);
                charIndex--;
            } else {
                typewriterEl.textContent = current.substring(0, charIndex + 1);
                charIndex++;
            }
            let speed = isDeleting ? 50 : 80;
            if (!isDeleting && charIndex === current.length) {
                speed = 2000;
                isDeleting = true;
            } else if (isDeleting && charIndex === 0) {
                isDeleting = false;
                roleIndex = (roleIndex + 1) % roles.length;
                speed = 500;
            }
            setTimeout(typeWriter, speed);
        }
        typeWriter();

        // Mobile menu
        const menuBtn = document.getElementById('mobile-menu-btn');
        const menuClose = document.getElementById('mobile-menu-close');
        const mobileMenu = document.getElementById('mobile-menu');
        const menuOverlay = document.getElementById('mobile-menu-overlay');

        function closeMenu() {
            if (!mobileMenu || !menuOverlay) return;
            mobileMenu.classList.remove('open');
            menuOverlay.classList.remove('open');
        }
        if (menuBtn && mobileMenu && menuOverlay) {
            menuBtn.addEventListener('click', () => {
                mobileMenu.classList.add('open');
                menuOverlay.classList.add('open');
            });
            if (menuClose) menuClose.addEventListener('click', closeMenu);
            menuOverlay.addEventListener('click', closeMenu);
            mobileMenu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
        }

        let revealObserver = null;

        function escapeHtml(str) {
            if (!str) return '';
            const div = document.createElement('div');
            div.textContent = str;
            return div.innerHTML;
        }

        function projectLinksHtml(p) {
            const links = [];
            if (p.links && p.links.dockerhub) {
                links.push(`<a href="${escapeHtml(p.links.dockerhub)}" target="_blank" rel="noopener noreferrer" class="text-gray-400 hover:text-[#00ff88] transition-colors" title="Docker Hub"><i class="fab fa-docker"></i></a>`);
            }
            if (p.links && p.links.github) {
                links.push(`<a href="${escapeHtml(p.links.github)}" target="_blank" rel="noopener noreferrer" class="text-gray-400 hover:text-[#00ff88] transition-colors" title="GitHub"><i class="fab fa-github"></i></a>`);
            }
            return links.length ? `<div class="flex gap-3">${links.join('')}</div>` : '';
        }

        function buildProjectCard(p, isFeatured) {
            const primaryUrl = (p.links && (p.links.github || p.links.dockerhub)) || '#';
            const tagsHtml = (p.tags || []).map(t => `<span class="project-tag">${escapeHtml(t)}</span>`).join('');
            const featuredClass = isFeatured ? ' project-card--featured' : '';
            const badge = isFeatured ? '<span class="featured-badge">Featured</span>' : '';
            const imgClass = isFeatured ? 'w-full h-full object-cover min-h-[220px]' : 'w-full h-48 object-cover';

            return `<article class="project-card glass-card rounded-xl overflow-hidden reveal${featuredClass}">
                <a href="${escapeHtml(primaryUrl)}" target="_blank" rel="noopener noreferrer" class="project-card-media block">
                    <img src="${escapeHtml(p.image)}" alt="${escapeHtml(p.title)}" class="${imgClass}">
                </a>
                <div class="p-5 flex flex-col">
                    <div class="flex flex-wrap items-center gap-2 mb-3">${badge}${tagsHtml}</div>
                    <h3 class="font-mono font-bold text-white text-lg mb-2">${escapeHtml(p.title)}</h3>
                    ${Array.isArray(p.writeup) && p.writeup.length
                        ? `<div class="mb-4">${p.writeup.map(para => `<p class="text-gray-400 text-sm mb-3 leading-relaxed">${escapeHtml(para)}</p>`).join('')}</div>`
                        : `<p class="text-gray-400 text-sm mb-4 leading-relaxed">${escapeHtml(p.description)}</p>`}
                    ${projectLinksHtml(p)}
                </div>
            </article>`;
        }

        async function renderProjects() {
            const grid = document.getElementById('projects-grid');
            if (!grid) return;
            try {
                const res = await fetch('data/projects.json');
                if (!res.ok) throw new Error('Fetch failed');
                const projects = await res.json();
                const visible = projects.filter(p => p.visible === true);
                const sorted = [...visible].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
                grid.innerHTML = sorted.map((p, i) => buildProjectCard(p, p.featured === true && i === 0)).join('');
                document.querySelectorAll('#projects-grid .project-card').forEach((el, i) => {
                    el.style.transitionDelay = `${i * 60}ms`;
                });
                if (revealObserver) {
                    grid.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
                }
            } catch (err) {
                console.error('Failed to load projects', err);
                grid.innerHTML = '<p class="error col-span-full py-8 text-center">Failed to load projects. Please try again.</p>';
            }
        }

        const TECH_CATEGORY_ORDER = ['Cloud', 'Orchestration', 'IaC / CI', 'Systems', 'Languages', 'Data', 'Observability'];
        const TECH_CATEGORY_ICONS = {
            'Cloud': '☁️',
            'Orchestration': '☸️',
            'IaC / CI': '⚙️',
            'Systems': '🖥️',
            'Languages': '💻',
            'Data': '🗄️',
            'Observability': '📡'
        };

        async function renderTechStack() {
            const grid = document.getElementById('techstack-grid');
            if (!grid) return;
            try {
                const res = await fetch('data/techstack.json');
                if (!res.ok) throw new Error('Fetch failed');
                const techs = await res.json();
                const visible = techs.filter(t => t.visible === true);
                const groups = {};
                visible.forEach(t => {
                    const cat = t.category || 'Other';
                    (groups[cat] ||= []).push(t);
                });
                const ordered = TECH_CATEGORY_ORDER.filter(cat => groups[cat] && groups[cat].length);
                Object.keys(groups).forEach(cat => {
                    if (!ordered.includes(cat)) ordered.push(cat);
                });

                grid.innerHTML = ordered.map(cat => `
                    <div class="tech-group reveal">
                        <h3 class="tech-group-title"><span class="tech-group-icon" aria-hidden="true">${TECH_CATEGORY_ICONS[cat] || '•'}</span>${escapeHtml(cat)}</h3>
                        <div class="tech-grid">
                            ${groups[cat].map(t => `
                                <div class="tech-tile">
                                    <img src="${escapeHtml(t.icon)}" alt="${escapeHtml(t.name)}" />
                                    <span>${escapeHtml(t.name)}</span>
                                </div>
                            `).join('')}
                        </div>
                    </div>
                `).join('');

                if (revealObserver) {
                    grid.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
                }
            } catch (err) {
                console.error('Failed to load tech stack', err);
                grid.innerHTML = '<p class="error col-span-full py-8 text-center">Failed to load tech stack. Please try again.</p>';
            }
        }

        function buildTimelineCard(companyName, role, options = {}) {
            const { showCompanyHeader = false, showCompanyInCard = true, location = '' } = options;
            const promotedBadge = role.promoted === true ? '<span class="promoted-badge">↑ Promoted</span>' : '';

            const companyHeaderHtml = showCompanyHeader ? `<h3 class="font-mono font-bold text-white text-lg mb-3">${escapeHtml(companyName)}</h3>` : '';
            const companyInCardHtml = showCompanyInCard ? `<h3 class="font-mono font-bold text-white text-lg">${escapeHtml(companyName)}</h3>` : '';
            const titleHtml = `<p class="text-gray-200 font-mono text-sm">${escapeHtml(role.title)}${promotedBadge ? ' ' + promotedBadge : ''}</p>`;
            const metaParts = [`${escapeHtml(role.from)} – ${escapeHtml(role.to)}`];
            if (location) metaParts.push(escapeHtml(location));
            const dateHtml = `<p class="text-gray-500 text-sm mt-1">${metaParts.join(' · ')}</p>`;
            const bullets = (role.bullets || []).map(b => `<li>${escapeHtml(b)}</li>`).join('');
            const bulletsHtml = bullets ? `<ul class="experience-bullets">${bullets}</ul>` : '';

            return `
                <div class="timeline-item">
                    <div class="timeline-center">
                        <div class="dot timeline-dot"></div>
                    </div>
                    <div class="timeline-content">
                        ${companyHeaderHtml}
                        <div class="timeline-card glass-card rounded-xl p-6 w-full reveal">
                            ${companyInCardHtml}
                            ${titleHtml}
                            ${dateHtml}
                            ${bulletsHtml}
                        </div>
                    </div>
                </div>
            `;
        }

        async function renderExperience() {
            const container = document.getElementById('experience-timeline');
            if (!container) return;
            try {
                const res = await fetch('data/experience.json');
                if (!res.ok) throw new Error('Fetch failed');
                const companies = await res.json();
                const visible = companies.filter(c => c.visible === true);

                container.innerHTML = visible.map(company => {
                    const isMultiRole = Array.isArray(company.roles) && company.roles.length > 1;
                    return (company.roles || []).map((role, roleIdx) => {
                        return buildTimelineCard(company.company, role, {
                            showCompanyHeader: isMultiRole && roleIdx === 0,
                            showCompanyInCard: !isMultiRole,
                            location: company.location || ''
                        });
                    }).join('');
                }).join('');

                if (revealObserver) {
                    container.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
                }
            } catch (err) {
                console.error('Failed to load experience', err);
                container.innerHTML = '<p class="error py-8 text-center">Failed to load experience. Please try again.</p>';
            }
        }

        function initScrollSpy() {
            const sectionIds = ['about', 'skills', 'experience', 'projects', 'contact'];
            const links = document.querySelectorAll('.nav-link[href^="#"]');
            if (!links.length) return;

            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting) return;
                    const hash = '#' + entry.target.id;
                    links.forEach(link => {
                        link.classList.toggle('nav-active', link.getAttribute('href') === hash);
                    });
                });
            }, { rootMargin: '-35% 0px -55% 0px', threshold: 0 });

            sectionIds.forEach(id => {
                const el = document.getElementById(id);
                if (el) observer.observe(el);
            });
        }

        document.addEventListener('DOMContentLoaded', () => {
            const prefersReducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

            const observerOptions = { threshold: 0.1, rootMargin: '0px 0px -50px 0px' };
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) entry.target.classList.add('visible');
                });
            }, observerOptions);
            document.querySelectorAll('.fade-in-up').forEach(el => observer.observe(el));

            if (!prefersReducedMotion) {
                revealObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            entry.target.classList.add('visible');
                            revealObserver.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.12 });
                document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));
            } else {
                document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));
            }

            function animateCounter(el) {
                const target = parseInt(el.dataset.target);
                const suffix = el.dataset.suffix || '';
                const duration = 1200;
                const steps = 40;
                const increment = target / steps;
                let step = 0;

                const timer = setInterval(() => {
                    step++;
                    const current = Math.min(Math.round(increment * step), target);
                    el.textContent = current + suffix;
                    if (step >= steps) clearInterval(timer);
                }, duration / steps);
            }

            if (prefersReducedMotion) {
                document.querySelectorAll('.stat-number').forEach(el => {
                    const target = parseInt(el.dataset.target);
                    const suffix = el.dataset.suffix || '';
                    el.textContent = target + suffix;
                });
            } else {
                const statsObserver = new IntersectionObserver((entries) => {
                    entries.forEach(entry => {
                        if (entry.isIntersecting) {
                            const counter = entry.target.querySelector('.stat-number');
                            if (counter) animateCounter(counter);
                            statsObserver.unobserve(entry.target);
                        }
                    });
                }, { threshold: 0.5 });
                document.querySelectorAll('.stat-card').forEach(el => statsObserver.observe(el));
            }

            initScrollSpy();
            renderProjects();
            renderTechStack();
            renderExperience();
        });

        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const href = this.getAttribute('href');
                if (!href || href === '#') return;
                const target = document.querySelector(href);
                if (!target) return;
                e.preventDefault();
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            });
        });
