import { auth } from "@/auth";
import { SignInButton } from "@/components/sign-in-button";
import { isDemoMode } from "@/lib/env";

export default async function LoginPage() {
  const session = await auth();

  return (
    <main className="login-screen">
      <section className="login-card">
        <p className="eyebrow">Mail Shield Lab</p>
        <h1>{isDemoMode ? "Demo mode enabled" : "Google login required"}</h1>
        <p className="muted">
          {isDemoMode
            ? "지금 배포본은 시현 전용 모드입니다. 데모 데이터와 화면 흐름을 바로 확인할 수 있습니다."
            : "서비스 인증은 Google OAuth로 처리하고, Gmail/Yahoo/Naver 메일함은 별도 IMAP 계정으로 연결합니다."}
        </p>
        {isDemoMode ? (
          <a className="button button-primary button-large" href="/">
            데모 대시보드 열기
          </a>
        ) : session?.user?.email ? (
          <a className="button button-primary button-large" href="/">
            대시보드로 이동
          </a>
        ) : (
          <SignInButton />
        )}
        <div className="login-hint">
          <strong>Demo notes</strong>
          <ul className="simple-list">
            <li>Gmail 연결에는 2단계 인증과 앱 비밀번호가 필요합니다.</li>
            <li>DB 미설정 상태에서는 데모 데이터가 표시됩니다.</li>
            <li>실제 수집/분석은 별도 워커에서 실행됩니다.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
