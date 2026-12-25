import { Component } from 'react'
import i18n from '../i18n'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, info) {
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-page text-ink px-6">
          <div className="max-w-md text-center space-y-4">
            <h1 className="font-display text-4xl font-bold">{i18n.t('errorBoundary.title')}</h1>
            <p className="text-sm text-muted">{i18n.t('errorBoundary.subtitle')}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="link-underline text-accent text-sm font-medium cursor-pointer"
            >
              {i18n.t('errorBoundary.reload')}
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
