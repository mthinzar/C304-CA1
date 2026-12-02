import { useState } from 'react';
export default function Login({ accounts, onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    function submit(e) { e.preventDefault(); const matches = accounts.filter(a => a.email === email.trim().toLowerCase() && a.password === password); if (matches.length)
        onLogin(matches[0]);
    else
        setError('Incorrect email or password.'); }
    return <section className="setup-card">
<h2>Welcome back</h2>
<p>Sign in to your SmartStore workspace.</p>
<form onSubmit={submit}>
<label>Email<input required type="email" value={email} onChange={e => setEmail(e.target.value)}/>
</label>
<label>Password<input required type="password" value={password} onChange={e => setPassword(e.target.value)}/>
</label>
<button>Login</button>
</form>
<p role="alert">{error}</p>
</section>;
}
