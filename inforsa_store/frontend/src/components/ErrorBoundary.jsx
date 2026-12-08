import { Component } from 'react';
import { AlertTriangle, RotateCw } from 'lucide-react';
import { Button } from './ui/button';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, errorInfo) {
    console.error('ErrorBoundary menangkap error:', error, errorInfo);
  }

  handleReload = () => {
    this.setState({ error: null });
    window.location.reload();
  };

  render() {
    const error = this.state.error;

    if (!error) {
      return this.props.children;
    }

    return (
      <div className="mx-auto flex min-h-svh w-[min(100%-2rem,80rem)] items-center justify-center py-16">
        <div
          className="w-full max-w-xl rounded-2xl border border-hairline bg-surface p-6"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={22}
              strokeWidth={1.75}
              aria-hidden="true"
              className="mt-0.5 flex-none text-muted"
            />
            <div className="min-w-0">
              <p className="text-sm font-medium leading-snug text-quiet">Gangguan layar</p>
              <h1 className="mt-1 text-xl font-semibold tracking-tight">Halaman tidak bisa dimuat.</h1>
              <p className="mt-2 text-[0.875rem] leading-relaxed text-muted">
                Ada gangguan pada aplikasi INFORSA STORE. Anda bisa mencoba memuat ulang halaman,
                atau kembali ke beranda.
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <Button type="button" variant="specular" onClick={this.handleReload}>
                  <RotateCw size={16} strokeWidth={1.75} aria-hidden="true" />
                  Muat Ulang Halaman
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    this.setState({ error: null });
                    window.location.assign('/');
                  }}
                >
                  Ke Beranda
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }
}
