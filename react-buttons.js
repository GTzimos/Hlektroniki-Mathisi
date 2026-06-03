(function () {
  function onGlobal(name, fallback) {
    return typeof window[name] === 'function' ? window[name] : fallback;
  }

  function MotionButton(props) {
    var _React$useState = React.useState(false),
      isHover = _React$useState[0],
      setIsHover = _React$useState[1];
    var _React$useState2 = React.useState(false),
      isPress = _React$useState2[0],
      setIsPress = _React$useState2[1];

    var classes = [props.className || '', 'react-motion-btn'];
    if (isHover) classes.push('is-hover');
    if (isPress) classes.push('is-press');

    return React.createElement(
      'button',
      {
        id: props.id,
        className: classes.join(' ').trim(),
        style: props.style,
        onMouseEnter: function () { return setIsHover(true); },
        onMouseLeave: function () {
          setIsHover(false);
          setIsPress(false);
        },
        onMouseDown: function () { return setIsPress(true); },
        onMouseUp: function () { return setIsPress(false); },
        onClick: props.onClick,
        type: 'button'
      },
      props.children
    );
  }

  function HeaderActions() {
    return React.createElement(
      'div',
      { className: 'header-actions react-header-actions' },
      React.createElement('div', {
        className: 'auth-user',
        id: 'authUser',
        style: { display: 'none' }
      }),
      React.createElement(
        MotionButton,
        {
          id: 'logoutBtn',
          className: 'btn-sm',
          style: { display: 'none' },
          onClick: function () { return onGlobal('logout', function () {})(); }
        },
        'Αποσύνδεση'
      ),
      React.createElement(
        MotionButton,
        {
          id: 'themeToggle',
          className: 'btn-sm',
          onClick: function () { return onGlobal('toggleTheme', function () {})(); }
        },
        'Dark'
      ),
      React.createElement(
        MotionButton,
        {
          className: 'btn-sm',
          onClick: function () { return window.print(); }
        },
        '🖨 Εκτύπωση'
      ),
      React.createElement(
        MotionButton,
        {
          className: 'btn-sm',
          onClick: function () { return onGlobal('exportData', function () {})(); }
        },
        '📥 JSON'
      ),
      React.createElement(
        MotionButton,
        {
          className: 'btn-sm',
          onClick: function () { return onGlobal('exportAsHTML', function () {})(); }
        },
        '🌐 HTML'
      ),
      React.createElement(
        MotionButton,
        {
          className: 'btn-sm',
          onClick: function () { document.getElementById('import-file').click(); }
        },
        '📂 Import'
      ),
      React.createElement(
        MotionButton,
        {
          className: 'btn-sm primary',
          onClick: function () { return onGlobal('openModal', function () {})("artifact"); }
        },
        '+ Προσθήκη'
      )
    );
  }

  function mountHeaderActions() {
    var rootElement = document.getElementById('headerActionsRoot');
    if (!rootElement || typeof ReactDOM === 'undefined') return;
    var root = ReactDOM.createRoot(rootElement);
    root.render(React.createElement(HeaderActions));
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountHeaderActions);
  } else {
    mountHeaderActions();
  }
})();
