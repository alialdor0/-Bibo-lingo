import React from 'react';
import { describeError, saveLastError } from '../utils/crashGuard';
import CrashScreen from './CrashScreen';

// شاشة لطيفة بدل الشاشة البيضاء عند حدوث خطأ غير متوقع أثناء الرسم. تحفظ تفاصيل الخطأ ليراجعها المطوّر.
export default class ErrorBoundary extends React.Component {
  state = { error: null };
  static getDerivedStateFromError(error) { return { error }; }
  componentDidCatch(error) { saveLastError(error); }
  render() {
    if (!this.state.error) return this.props.children;
    return <CrashScreen info={describeError(this.state.error)} onRetry={() => this.setState({ error: null })} />;
  }
}
