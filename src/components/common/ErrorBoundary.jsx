import { Component } from 'react';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, message: error?.message || 'Unexpected interface error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container-luxury" style={{ paddingBlock: '5rem', textAlign: 'center' }}>
          <p className="eyebrow">Atelier Notice</p>
          <h1 className="section-heading">Something interrupted this view</h1>
          <p style={{ color: 'var(--color-brown)', maxWidth: 480, margin: '1rem auto 2rem' }}>
            {this.state.message}
          </p>
          <button
            type="button"
            className="btn-luxury"
            onClick={() => window.location.assign('/')}
          >
            Return Home
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}
