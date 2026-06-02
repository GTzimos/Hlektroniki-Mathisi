(function () {
  function E(tag, props) {
    var children = Array.prototype.slice.call(arguments, 2);
    return React.createElement.apply(React, [tag, props || {}].concat(children));
  }

  function AuthCard() {
    var state = React.useState('login');
    var mode = state[0];
    var setMode = state[1];
    var isLogin = mode === 'login';

    React.useEffect(function () {
      window.setAuthMode = function (nextMode) {
        setMode(nextMode === 'signup' ? 'signup' : 'login');
      };
      return function () {
        if (window.setAuthMode) window.setAuthMode = undefined;
      };
    }, []);

    return E(
      'div',
      { className: 'auth-react-shell' },
      E(
        'div',
        { className: 'auth-react-card' },
        E('h2', { className: 'auth-react-title' }, isLogin ? 'Login' : 'Sign Up'),
        E(
          'p',
          { className: 'auth-react-subtitle' },
          isLogin ? 'Please enter your login and password!' : 'Create your account to start your e-Portfolio.'
        ),
        !isLogin &&
          E(
            'div',
            { className: 'auth-react-group' },
            E('label', { className: 'auth-react-label', htmlFor: 'signup-name' }, 'Full name'),
            E('input', {
              className: 'auth-react-input',
              id: 'signup-name',
              type: 'text',
              placeholder: 'π.χ. Μαρία Παπαδοπούλου'
            })
          ),
        E(
          'div',
          { className: 'auth-react-group' },
          E(
            'label',
            { className: 'auth-react-label', htmlFor: isLogin ? 'login-email' : 'signup-email' },
            'Email address'
          ),
          E('input', {
            className: 'auth-react-input',
            id: isLogin ? 'login-email' : 'signup-email',
            type: 'email',
            placeholder: 'name@example.com'
          })
        ),
        E(
          'div',
          { className: 'auth-react-group' },
          E(
            'label',
            { className: 'auth-react-label', htmlFor: isLogin ? 'login-password' : 'signup-password' },
            'Password'
          ),
          E('input', {
            className: 'auth-react-input',
            id: isLogin ? 'login-password' : 'signup-password',
            type: 'password',
            placeholder: isLogin ? '••••••••' : 'Τουλάχιστον 6 χαρακτήρες'
          })
        ),
        !isLogin &&
          E(
            'div',
            { className: 'auth-react-group' },
            E('label', { className: 'auth-react-label', htmlFor: 'signup-confirm' }, 'Confirm password'),
            E('input', {
              className: 'auth-react-input',
              id: 'signup-confirm',
              type: 'password',
              placeholder: 'Επανάληψη password'
            })
          ),
        isLogin && E('p', { className: 'auth-react-forgot' }, E('a', { href: '#!' }, 'Forgot password?')),
        E(
          'button',
          {
            className: 'btn-sm primary auth-submit',
            type: 'button',
            onClick: function () {
              if (isLogin && typeof window.loginUser === 'function') window.loginUser();
              if (!isLogin && typeof window.signupUser === 'function') window.signupUser();
            }
          },
          isLogin ? 'Login' : 'Create account'
        ),
        E(
          'div',
          { className: 'auth-react-signup' },
          isLogin ? E('span', null, "Don't have an account? ") : E('span', null, 'Already have an account? '),
          E(
            'a',
            {
              href: '#!',
              onClick: function (event) {
                event.preventDefault();
                setMode(isLogin ? 'signup' : 'login');
              }
            },
            isLogin ? 'Sign Up' : 'Login'
          )
        )
      )
    );
  }

  function mountAuthCard() {
    var rootElement = document.getElementById('authReactRoot');
    if (!rootElement || typeof ReactDOM === 'undefined') return;
    ReactDOM.createRoot(rootElement).render(E(AuthCard));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAuthCard);
  } else {
    mountAuthCard();
  }
})();
