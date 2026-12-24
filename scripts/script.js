const greeting = document.querySelector('details');
const input = greeting.querySelector('input');
const welcome = document.querySelector('#welcome');

function greet(name) {
    input.value = name;
    welcome.textContent = name ? 'Welcome, ' + name : 'Welcome to my blog';
}

try { greet(localStorage.getItem('username') || ''); } catch {}
greeting.querySelector('form').addEventListener('submit', event => {
    event.preventDefault();
    const name = input.value.trim();
    greet(name);
    try { localStorage.setItem('username', name); } catch {}
    greeting.open = false;
    greeting.querySelector('summary').focus();
});
