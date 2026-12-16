const SUPABASE_URL = 'https://ovabnduitrmdiehhbdrh.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_30e7O0oAnWm2tenIgCGOLA_MxwzefB8';
const supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function getCurrentUser() {
    const { data: { user } } = await supabaseClient.auth.getUser();
    return user;
}

async function requireLogin(actionName = 'do this') {
    const user = await getCurrentUser();
    if (!user) {
        alert(`Please log in or create an account to ${actionName}.`);
        window.location.href = 'account_login_register.html';
        return false;
    }
    return true;
}


document.addEventListener('DOMContentLoaded', () => {
    const accBtn = document.getElementById('acc-btn');
    if (accBtn) {
        const closeBtn = document.getElementById('close-panel-btn');
        const panel = document.getElementById('side-panel');
        const panelContent = document.getElementById('panel-content');

        async function loadAccountContent() {
            try {
                const response = await fetch('accPage.html'); 
                if (!response.ok) throw new Error('Could not load account details.');
                panelContent.innerHTML = await response.text();
                const user = await getCurrentUser();
                if (user) {
                    const username = user.user_metadata?.username || 'Member';
                    document.getElementById('username').textContent = `Username: ${username}`;
                    document.getElementById('email').textContent = `Email: ${user.email}`;
                    document.getElementById('register').style.display = 'none';
                } else {
                    document.getElementById('logout').style.display = 'none';
                }
            } catch (error) {
                panelContent.innerHTML = `<p style="color: red;">Error: ${error.message}</p>`;
            }
        }
        let closeTimeout;
        function openPanel() {
            clearTimeout(closeTimeout);
            if (panelContent.innerHTML.trim() === "") {
                loadAccountContent();
            }
            panel.classList.add('panel-visible');
        }

        function scheduleClose() {
            closeTimeout = setTimeout(() => {
                panel.classList.remove('panel-visible');
            }, 250);
        }

        accBtn.addEventListener('mouseenter', openPanel);
        accBtn.addEventListener('click', openPanel);
        panel.addEventListener('mouseenter', () => clearTimeout(closeTimeout));
        panel.addEventListener('mouseleave', scheduleClose);

        closeBtn.addEventListener('click', () => {
            clearTimeout(closeTimeout);
            panel.classList.remove('panel-visible');
        });

        panelContent.addEventListener('click', async (event) => {
            const id = event.target.id;

            if (id === 'register') {
                window.location.href = 'account_login_register.html';
            } 
            else if (id === 'coupons') {
                if (!(await requireLogin('view your available coupons'))) return;
                alert('Your coupons: INK20 (20% off first order)');
            } 
            else if (id === 'code-redeem') {
                if (!(await requireLogin('redeem a promo code'))) return;
                const code = prompt('Enter your promo code:');
                if (code) alert(`Promo code "${code.toUpperCase()}" applied!`);
            } 
            else if (id === 'order-history') {
                if (!(await requireLogin('view your order history'))) return;
                alert('You have no past orders yet.');
            } 
            else if (id === 'settings') {
                if (!(await requireLogin('access account settings'))) return;
                alert('Account settings coming soon!');
            } 
            else if (id === 'logout') {
                await supabaseClient.auth.signOut();
                window.location.reload();
            }
        });
    }

    document.querySelectorAll('.copy-btn').forEach(button => {
        button.addEventListener('click', async () => {
            const code = button.getAttribute('data-code');
            try {
                await navigator.clipboard.writeText(code);
                const originalText = button.textContent;
                button.textContent = 'Copied!';
                setTimeout(() => {
                    button.textContent = originalText;
                }, 2000);
            } catch (err) {
                console.error('Failed to copy code:', err);
            }
        });
    });

    document.querySelectorAll('.info-btn').forEach(button => {
        button.addEventListener('click', async () => {
            const code = button.getAttribute('data-code');
            try {
                await navigator.clipboard.writeText(code);
                const originalText = button.textContent;
                button.textContent = 'Copied!';
                setTimeout(() => {
                    button.textContent = originalText;
                }, 2000);
            } catch (err) {
                console.error('Failed to copy code:', err);
            }
        });
    });

    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        const loginForm = document.getElementById('login-form');
        const loginError = document.getElementById('login-error');
        const registerError = document.getElementById('register-error');

        registerForm.addEventListener('submit', async (event) => {
            event.preventDefault();
            const username = document.getElementById('register-username').value.trim();
            const email = document.getElementById('register-email').value.trim();
            const password = document.getElementById('register-password').value;

        if (username.length < 3) {
            registerError.textContent = 'Username must be at least 3 characters.';
            return;
        }
        if (email.length < 3 || email.length > 254) {
            registerError.textContent = 'Email must be 3–254 characters.';
            return;
        }
        if (password.length < 8 || password.length > 18) {
            registerError.textContent = 'Password must be 8–18 characters.';
            return;
        }

        registerError.textContent = '';

        const { error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {data: {username} }
        });

        if (error) {
            registerError.textContent = error.message;
        } else {
            alert('Account created!');
            window.location.href = 'index.html';
        }
    });

    loginForm.addEventListener('submit', async (event) => {
        event.preventDefault();
        const email = document.getElementById('login-username').value.trim();
        const password = document.getElementById('login-password').value;

        if (email.length < 3) {
            loginError.textContent = 'Email must be at least 3 characters.';
            return;
        }
        if (password.length < 8 || password.length > 18) {
            loginError.textContent = 'Password must be 8–18 characters.';
            return;
        }

        loginError.textContent = '';

        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) {
            loginError.textContent = error.message;
        } else {
            window.location.href = 'index.html';
        }
        });
    }
        // 5. Dynamic Middle Section Navigation
    const mainView = document.getElementById('main-view');
    const mainNav = document.querySelector('.main-nav');
    console.log('Nav check:', { mainView, mainNav });

    if (mainView && mainNav) {
        const homeHTML = mainView.innerHTML;

        mainNav.addEventListener('click', async (event) => {
            const link = event.target.closest('.nav-link');
            if (!link) return;

            const page = link.getAttribute('data-page');

            if (page === 'home') {
                mainView.innerHTML = homeHTML;
                return;
            }
            if (!page) return;
            event.preventDefault();

            try {
                const response = await fetch(page);
                if (!response.ok) throw new Error('Page coming soon!');
                mainView.innerHTML = await response.text();
            } catch (error) {
                mainView.innerHTML = `<h3>${link.textContent}</h3><p style="text-align:center;">${error.message}</p>`;
            }
        });
    }
    const user = window.authenticatedUser;
    if (user && user.authenticated === true && typeof user.usernameOrEmail === "string") {
        document.getElementById("sender").value = user.usernameOrEmail;
    }

    const form1 = document.getElementById("direct-message-form");
    if (form1) {
        const status = document.getElementById("form-status");
        form1.addEventListener("submit", (event) => {
            event.preventDefault();
            status.textContent = "Your message has been sent.";
            status.classList.remove("error");
            form1.reset();
        });
    }

    const form2 = document.getElementById('review-form');
    if (form2) {
        const list = document.getElementById('review-list');
        const count = document.getElementById('review-count');

        function updateCount() {
            const total = list.querySelectorAll('.review').length;
            count.textContent = `${total} ${total === 1 ? 'review' : 'reviews'}`;
        }

        function renderReview(rating, dateIso, dateText, text) {
            const article = document.createElement('article');
            article.className = 'review';

            const top = document.createElement('div');
            top.className = 'review-top';
            const stars = document.createElement('span');
            stars.className = 'rating';
            stars.setAttribute('aria-label', `${rating} out of 5`);
            stars.append(document.createTextNode(`${'★'.repeat(rating)}${'☆'.repeat(5 - rating)} `));
            const score = document.createElement('span');
            score.textContent = `${rating}/5`;
            stars.append(score);

            const date = document.createElement('time');
            date.dateTime = dateIso;
            date.textContent = dateText;
            top.append(stars, date);
            article.append(top);

            if (text) {
                const paragraph = document.createElement('p');
                paragraph.textContent = text;
                article.append(paragraph);
            }

            list.prepend(article);
        }
        async function loadReviews() {
            const { data, error } = await supabaseClient
                .from('reviews')
                .select('rating, review_text, created_at')
                .order('created_at', { ascending: true });

            if (!error && data) {
                data.forEach(row => {
                    const d = new Date(row.created_at);
                    const dateIso = d.toISOString().slice(0, 10);
                    const dateText = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                    renderReview(row.rating, dateIso, dateText, row.review_text);
                });
            }
            updateCount();
        }
        form2.addEventListener('submit', async (event) => {
            event.preventDefault();
            if (!form2.reportValidity()) return;

            const rating = Number(form2.elements.rating.value);
            if (!Number.isInteger(rating) || rating < 1 || rating > 5) return;

            const text = form2.elements.review.value.trim();

            const { data, error } = await supabaseClient
                .from('reviews')
                .insert([{ rating: rating, review_text: text }])
                .select();

            if (!error && data && data[0]) {
                const d = new Date(data[0].created_at);
                const dateIso = d.toISOString().slice(0, 10);
                const dateText = d.toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
                renderReview(rating, dateIso, dateText, text);
                form2.reset();
                updateCount();
            } else {
                console.error('Supabase insert error:', error);
                alert('Could not save review right now.');
            }
        });
        loadReviews();
    }
});


