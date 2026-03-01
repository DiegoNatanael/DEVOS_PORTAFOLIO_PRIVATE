
// ============================================
//  TERMINAL CHATBOT EASTER EGG
// ============================================
(function () {
    const terminal = document.getElementById('devos-terminal');
    const output = document.getElementById('term-output');
    const input = document.getElementById('term-input');
    const cmdHistory = [];
    let historyIndex = -1;

    // ---- RESPONSES DATABASE ----
    const responses = {
        'help': [
            '  Available commands:',
            '  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500',
            '  <span class="accent">about</span>       \u2192 Who am I?',
            '  <span class="accent">skills</span>      \u2192 My tech stack',
            '  <span class="accent">projects</span>    \u2192 Featured work',
            '  <span class="accent">contact</span>     \u2192 How to reach me',
            '  <span class="accent">experience</span>  \u2192 Career timeline',
            '  <span class="accent">education</span>   \u2192 Academic background',
            '  <span class="accent">hire</span>        \u2192 Why hire me?',
            '  <span class="accent">stack</span>       \u2192 What built this site',
            '  <span class="accent">hobbies</span>     \u2192 Outside of code',
            '  <span class="accent">quote</span>       \u2192 A random dev quote',
            '  <span class="accent">secret</span>      \u2192 \uD83E\uDD2B',
            '  <span class="accent">matrix</span>      \u2192 Take the red pill',
            '  <span class="accent">clear</span>       \u2192 Clear terminal',
            '  <span class="accent">exit</span>        \u2192 Close terminal',
        ],
        'about': [
            '  \u250C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508',
            '  \u2502  \uD83D\uDC68\u200D\uD83D\uDCBB NATANAEL GONZALEZ           \u2502',
            '  \u251C\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508',
            '  \u2502  IT Ops & Software Engineer      \u2502',
            '  \u2502  Building systems that eliminate \u2502',
            '  \u2502  manual server bottlenecks and   \u2502',
            '  \u2502  manual handoffs.                \u2502',
            '  \u2502                                  \u2502',
            '  \u2502  Specializing in Automation,     \u2502',
            '  \u2502  Backend Systems, and            \u2502',
            '  \u2502  AI Integration.                 \u2502',
            '  \u2514\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2508',
        ],
        'skills': [
            '  <span class="accent">\u25B8 Languages:</span>   Python, JavaScript, TypeScript, C, SQL',
            '  <span class="accent">\u25B8 Frontend:</span>    React, Next.js, HTML/CSS, Three.js',
            '  <span class="accent">\u25B8 Backend:</span>     FastAPI, Django, Node.js, Flask',
            '  <span class="accent">\u25B8 Database:</span>    PostgreSQL, MongoDB, Redis',
            '  <span class="accent">\u25B8 DevOps:</span>      Docker, Linux, Git, CI/CD, AWS',
            '  <span class="accent">\u25B8 AI/ML:</span>       TensorFlow, PyTorch, NLP pipelines',
        ],
        'projects': [
            '  <span class="accent">[01]</span> \u00C9chame la Mano \u2014 Full-Stack LSM App',
            '       Team Lead of 6 engineers. Sign language learning.',
            '  <span class="accent">[02]</span> Chaotic Password Gen \u2014 Deterministic Chaos',
            '       High-entropy hashes from double pendulum physics.',
            '  <span class="accent">[03]</span> TOEFL ITP Prep Tool \u2014 AI Integration',
            '       Llama3 powered adaptive learning + NVIDIA NIM.',
            '  <span class="accent">[04]</span> Clash Royale Predictor \u2014 Data Science',
            '       ML win-rate engine trained on 700k matches.',
            '  <span class="accent">[05]</span> CipherNote \u2014 Security Platform',
            '       Secure, encrypted collaborative workspace.',
            '',
            '  <span class="dim">Tip: Open the "Projects" file icon for quick links!</span>',
        ],
        'contact': [
            '  <span class="accent">\uD83D\uDCE7 Email:</span>    natanael.gonzalez.dev@email.com',
            '  <span class="accent">\uD83D\uDC7E GitHub:</span>   github.com/DiegoNatanael',
            '  <span class="accent">\uD83D\uDCBC LinkedIn:</span> linkedin.com/in/DiegoNatanael',
            '',
            '  <span class="dim">Always open to new opportunities & system challenges!</span>',
        ],
        'experience': [
            '  <span class="accent">2024 \u2014 Present</span>  Full Stack Developer (Freelance)',
            '  <span class="dim">  \u2192 Custom web apps, APIs, cloud infrastructure</span>',
            '',
            '  <span class="accent">2023 \u2014 2024</span>     Backend Engineer (Tech Company)',
            '  <span class="dim">  \u2192 Microservices, 40% API speed improvement</span>',
            '',
            '  <span class="accent">2022 \u2014 2023</span>     Junior Developer (Startup)',
            '  <span class="dim">  \u2192 SaaS platform, CI/CD, automated testing</span>',
        ],
        'education': [
            '  <span class="accent">\uD83C\uDF93 CS50P</span>  \u2014 Harvard (edX)',
            '     Introduction to Programming with Python',
            '  <span class="accent">\uD83C\uDF93 CS50W</span>  \u2014 Harvard (edX)',
            '     Web Programming with Python & JavaScript',
            '  <span class="accent">\uD83C\uDF93 freeCodeCamp</span> \u2014 Responsive Web Design',
            '',
            '  <span class="dim">Full certificates and CVs in the Credentials section!</span>',
        ],
        'hire': [
            '  Why should you hire me? Let me compile the reasons...',
            '',
            '  <span class="accent">\u2714</span> I write clean, maintainable, documented code',
            '  <span class="accent">\u2714</span> I deliver on time (and communicate proactively)',
            '  <span class="accent">\u2714</span> Full-stack: I can own a feature end-to-end',
            '  <span class="accent">\u2714</span> I genuinely love what I do',
            '  <span class="accent">\u2714</span> I built this entire OS portfolio from scratch \uD83D\uDE0E',
            '',
            '  <span class="warn">Ready to talk? \u2192 your@email.com</span>',
        ],
        'stack': [
            '  This portfolio was built with:',
            '',
            '  <span class="accent">\u25B8</span> HTML5 + CSS3 (hand-crafted, no frameworks)',
            '  <span class="accent">\u25B8</span> Vanilla JavaScript (Web Animations API)',
            '  <span class="accent">\u25B8</span> Three.js for the wireframe 3D background',
            '  <span class="accent">\u25B8</span> Custom OS window manager with genie effect',
            '  <span class="accent">\u25B8</span> Custom cursor, taskbar, start menu',
            '  <span class="accent">\u25B8</span> This terminal chatbot \uD83D\uDE09',
            '',
            '  <span class="dim">Zero dependencies. Zero frameworks. Pure craft.</span>',
        ],
        'hobbies': [
            '  When I\'m not writing code, you\'ll find me:',
            '',
            '  <span class="accent">\uD83C\uDFAE</span> Gaming',
            '  <span class="accent">\uD83C\uDFA5</span> Listening to music',
            '  <span class="accent">\uD83D\uDCDA</span> Learning new tech',
            '  <span class="accent">\u2615</span> Drinking way too much coffee',
            '  <span class="accent">\uD83C\uDf0C</span> Exploring AI and machine learning',
        ],
        'secret': [
            '  <span class="warn">\u2022\u201D\u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022\u2014</span>',
            '  <span class="warn">\u2022\u2018  \uD83C\uDF89 You found the secret!        \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018                                  \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  Fun fact: This terminal was     \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  coded at 3 AM while listening   \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  to lofi beats. The best code    \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  is written when the world       \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  is sleeping. \uD83C\uDF19                 \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018                                  \u2022\u2018</span>',
            '  <span class="warn">\u2022\u2018  Easter egg count: \u221E             \u2022\u2018</span>',
            '  <span class="warn">\u2022\u0161\u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 \u2022 </span>',
        ],
        'matrix': [
            '  <span class="accent">Wake up, Neo...</span>',
            '  <span class="accent">The Matrix has you...</span>',
            '',
            '  <span class="dim">Follow the white rabbit. \uD83D\uDC07</span>',
            '',
            '  <span class="accent">  01001000 01100101 01101100</span>',
            '  <span class="accent">  01101100 01101111 00100001</span>',
            '',
            '  <span class="dim">(That\'s "Hello!" in binary)</span>',
        ],
    };

    // Random dev quotes
    const quotes = [
        '"Any fool can write code that a computer can understand. Good programmers write code that humans can understand." \u2014 Martin Fowler',
        '"First, solve the problem. Then, write the code." \u2014 John Johnson',
        '"The best error message is the one that never shows up." \u2014 Thomas Fuchs',
        '"Code is like humor. When you have to explain it, it\'s bad." \u2014 Cory House',
        '"Simplicity is the soul of efficiency." \u2014 Austin Freeman',
        '"It\'s not a bug \u2014 it\'s an undocumented feature." \u2014 Anonymous',
        '"Programming isn\'t about what you know; it\'s about what you can figure out." \u2014 Chris Pine',
        '"Talk is cheap. Show me the code." \u2014 Linus Torvalds',
    ];

    function getResponse(cmd) {
        const lower = cmd.toLowerCase().trim();

        if (lower === 'clear') return '__CLEAR__';
        if (lower === 'exit' || lower === 'quit') return '__EXIT__';

        // Exact match
        if (responses[lower]) return responses[lower];

        // Quote
        if (lower === 'quote') {
            return ['  ' + quotes[Math.floor(Math.random() * quotes.length)]];
        }

        // Keyword fuzzy matching
        for (const key of Object.keys(responses)) {
            if (lower.includes(key)) return responses[key];
        }

        // Conversational fuzzy
        if (lower.match(/hi|hello|hey|sup|hola/)) {
            return ['  <span class="accent">Hey there! \uD83D\uDC4B</span> Welcome to DevOS Terminal.', '  Type <span class="accent">help</span> to see what I can do.'];
        }
        if (lower.match(/who|name/)) {
            return responses['about'];
        }
        if (lower.match(/thank|thanks|thx/)) {
            return ['  <span class="accent">You\'re welcome! \uD83D\uDE0A</span> Happy to help.'];
        }
        if (lower.match(/sudo/)) {
            return ['  <span class="warn">\u26A0 Nice try, but you don\'t have root access here.</span>', '  <span class="dim">This is a portfolio, not a real server \uD83D\uDE04</span>'];
        }
        if (lower === 'ls') {
            return ['  <span class="accent">about/</span>  <span class="accent">projects/</span>  <span class="accent">skills/</span>  <span class="accent">contact/</span>  README.md  <span class="dim">.secret</span>'];
        }
        if (lower === 'pwd') {
            return ['  /home/visitor/devos-portfolio'];
        }
        if (lower === 'whoami') {
            return ['  visitor \u2014 <span class="dim">a curious soul exploring this portfolio \u2728</span>'];
        }
        if (lower === 'date') {
            return ['  ' + new Date().toString()];
        }
        if (lower.startsWith('echo ')) {
            return ['  ' + cmd.substring(5)];
        }
        if (lower === 'neofetch') {
            return [
                '  <span class="accent">       ___      </span>  <span class="accent">visitor</span>@devos',
                '  <span class="accent">      /   \\     </span>  \u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500\u2500',
                '  <span class="accent">     / DevOS\\    </span>  <span class="accent">OS:</span> DevOS Portfolio v2.0',
                '  <span class="accent">    /   ____\\   </span>  <span class="accent">Host:</span> Your Browser',
                '  <span class="accent">   /   /    /   </span>  <span class="accent">Shell:</span> devos-terminal',
                '  <span class="accent">  /___/____/    </span>  <span class="accent">Theme:</span> Midnight Dark',
                '  <span class="accent">                </span>  <span class="accent">Icons:</span> Font Awesome 6',
                '                    <span class="accent">CPU:</span> Web Animations API',
                '                    <span class="accent">GPU:</span> Three.js (WebGL)',
            ];
        }

        // Unknown command
        return ['  <span class="dim">Command not found: ' + cmd + '</span>', '  Type <span class="accent">help</span> for available commands.'];
    }

    // ---- Type out response line by line ----
    async function typeResponse(lines) {
        for (const line of lines) {
            const div = document.createElement('div');
            div.className = 'term-line';
            div.innerHTML = '<span class="response">' + line + '</span>';
            output.appendChild(div);
            output.scrollTop = output.scrollHeight;
            await sleep(40);
        }
    }

    function sleep(ms) { return new Promise(r => setTimeout(r, ms)); }

    // ---- Handle command ----
    async function handleCommand(cmd) {
        if (!cmd.trim()) return;

        cmdHistory.push(cmd);
        historyIndex = cmdHistory.length;

        // Show the command in output
        const cmdLine = document.createElement('div');
        cmdLine.className = 'term-line';
        cmdLine.innerHTML = '<span class="prompt">visitor@devos:~$ </span><span class="cmd">' + cmd + '</span>';
        output.appendChild(cmdLine);

        const response = getResponse(cmd);

        if (response === '__CLEAR__') {
            output.innerHTML = '';
            return;
        }
        if (response === '__EXIT__') {
            closeTerm();
            return;
        }

        await typeResponse(response);
        output.scrollTop = output.scrollHeight;
    }

    // ---- Input handling ----
    input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
            const cmd = input.value;
            input.value = '';
            handleCommand(cmd);
        } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            if (historyIndex > 0) {
                historyIndex--;
                input.value = cmdHistory[historyIndex];
            }
        } else if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (historyIndex < cmdHistory.length - 1) {
                historyIndex++;
                input.value = cmdHistory[historyIndex];
            } else {
                historyIndex = cmdHistory.length;
                input.value = '';
            }
        }
    });

    // ---- Open / Close ----
    function openTerm() {
        terminal.classList.add('active');
        input.value = 'help';
        input.focus();
        if (output.children.length === 0) {
            typeResponse([
                '  <span class="accent">Welcome to DevOS Terminal!</span>',
                '  Type <span class="accent">help</span> to see available commands.',
                '',
            ]);
        }
    }

    function closeTerm() {
        terminal.style.animation = 'none';
        terminal.offsetHeight; // force reflow
        terminal.style.animation = '';
        terminal.classList.remove('active');
    }

    // ---- TRIGGER: Type "devos" anywhere ----
    let eggSeq = [];
    const eggCode = ['d', 'e', 'v', 'o', 's'];
    document.addEventListener('keydown', (e) => {
        // Don't capture if typing in an input field (except our terminal)
        if (e.target.tagName === 'INPUT' && e.target.id !== 'term-input') return;
        if (e.target.tagName === 'TEXTAREA') return;

        // Ctrl+` shortcut
        if (e.ctrlKey && e.key === '`') {
            e.preventDefault();
            if (terminal.classList.contains('active')) closeTerm();
            else openTerm();
            return;
        }

        // ESC to close
        if (e.key === 'Escape' && terminal.classList.contains('active')) {
            closeTerm();
            return;
        }

        // "devos" sequence
        if (!terminal.classList.contains('active')) {
            eggSeq.push(e.key.toLowerCase());
            if (eggSeq.length > eggCode.length) eggSeq.shift();
            if (JSON.stringify(eggSeq) === JSON.stringify(eggCode)) {
                e.preventDefault();
                eggSeq = [];
                openTerm();
            }
        }
    });

    // Click terminal area to focus input
    terminal.addEventListener('click', () => input.focus());
})();
