# AGENTS.md

Guidelines for AI agents working in this repository.

## Project Overview

This is a static portfolio website built with vanilla HTML, CSS, and JavaScript. No build system or package manager is used.

## Build/Lint/Test Commands

**No build system is configured.** This is a static website that runs directly in the browser.

- **Serve locally**: Use any static file server:
  - Python: `python -m http.server 8000`
  - Node: `npx serve .`
  - VS Code: Use Live Server extension
- **Lint**: No linter configured. Follow code style guidelines below.
- **Test**: No test framework configured. Test manually in browser.

## Code Style Guidelines

### HTML
- Use semantic HTML5 elements (`section`, `article`, `nav`, etc.)
- Indent with 4 spaces
- Use double quotes for attributes
- Include `alt` attributes on images
- Add comments for major sections: `<!-- ========== SECTION NAME ========== -->`

### CSS
- Use CSS custom properties (variables) defined in `:root` in `css/base.css`
- Follow BEM-like naming: `.block-element--modifier`
- Use kebab-case for class names
- Organize CSS in modular files, one per major section or effect:
  - `css/base.css` - Reset, variables, utilities
  - `css/hero.css` - Hero section styles
  - `css/about.css` - About card styles
  - `css/timeline.css` - Timeline section
  - `css/water-droplet.css` - Water splash / droplet animation
  - `css/optimizer.css` - Optimizer counter styles
  - `css/projects.css` - Project panel / card styles
  - `css/water-texture.css` - Underwater texture canvas
  - `css/pendulum.css` - Pendulum canvas & password preview
  - `css/contact.css` - Contact section
  - `css/responsive.css` - Media queries
- Use `will-change` sparingly for animated elements
- Support `prefers-reduced-motion` media query
- Use CSS Grid for layouts, Flexbox for components

### JavaScript
- Use vanilla JavaScript (no frameworks)
- Modular organization: one file per feature in `js/` directory
- Use `const` and `let`, avoid `var`
- Use camelCase for variables and functions
- Use PascalCase for constructor functions
- Prefix boolean variables with `is`, `has`, `should`
- Use strict equality (`===`, `!==`)
- Use template literals for string interpolation
- Add JSDoc comments for functions
- Check for element existence before manipulating: `if (!element) return;`
- Support `prefers-reduced-motion` for animations
- Use event delegation where appropriate
- Clean up event listeners and animations on component destruction

### File Organization
```
/
├── index.html                # Main entry point
├── css/
│   ├── base.css              # Variables, reset, utilities
│   ├── hero.css              # Hero section styles
│   ├── about.css             # About card
│   ├── timeline.css          # Timeline scroll effect
│   ├── water-droplet.css     # Water splash / droplet animation
│   ├── optimizer.css         # Optimizer counter
│   ├── projects.css          # Projects panels and cards
│   ├── water-texture.css     # Background canvas for projects
│   ├── pendulum.css          # Pendulum / password generator
│   ├── contact.css           # Contact section
│   └── responsive.css        # Media queries
├── js/
│   ├── main.js               # Entry point & orchestrator
│   └── components/
│       ├── component.js      # Base Component class
│       ├── hero-component.js
│       ├── about-component.js
│       ├── timeline-component.js
│       ├── water-droplet-component.js
│       ├── optimizer-component.js
│       ├── projects-component.js
│       └── contact-component.js
└── fonts/                    # Custom font files
```

### External Dependencies
Loaded via CDN in `index.html`:
- GSAP 3.12.5 (animation library)
- GSAP ScrollTrigger (scroll animations)
- Matter.js 0.19.0 (physics engine)

### Performance
- Use `will-change` only on actively animating elements
- Clean up ScrollTrigger instances when not needed
- Cancel `requestAnimationFrame` loops when sections leave viewport
- Use passive event listeners where possible
- Defer non-critical scripts

### Accessibility
- Support `prefers-reduced-motion` - disable animations when set
- Use semantic HTML
- Ensure keyboard navigation works
- Add ARIA labels where needed
- Maintain color contrast ratios (WCAG AA)

### Naming Conventions
- **Files**: kebab-case (`hero-section.js`, `main-styles.css`)
- **CSS Classes**: kebab-case (`.hero-section`, `.project-card`)
- **JavaScript Variables**: camelCase (`heroSection`, `projectData`)
- **Constants**: UPPER_SNAKE_CASE for true constants
- **IDs**: kebab-case matching element purpose (`#hero-section`, `#contact-form`)

### Error Handling
- Check DOM element existence before use
- Use optional chaining where supported
- Provide fallbacks for unsupported features
- Log errors to console in development
- Never expose sensitive data in client-side code

## Cursor/Copilot Rules

No existing Cursor rules (`.cursor/rules/` or `.cursorrules`) or Copilot instructions (`.github/copilot-instructions.md`) were found in this repository.

## Key Dependencies

- **GSAP**: Animation library for complex scroll-based animations
- **ScrollTrigger**: GSAP plugin for scroll-driven animations
- **Matter.js**: 2D physics engine (used for pendulum simulation)

## Notes for Agents

1. This is a **showcase portfolio** - visual polish is critical
2. Animations use GSAP ScrollTrigger extensively
3. The site has heavy scroll-based storytelling
4. Always test scroll animations thoroughly
5. Mobile responsiveness is important - test on actual devices
6. Performance matters - profile animations if adding new ones
