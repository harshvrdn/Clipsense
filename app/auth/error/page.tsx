export default function AuthErrorPage() {
  return (
    <div className="flex items-center justify-center min-h-[60vh] px-4 text-center space-y-4">
      <div>
        <h1 className="text-2xl font-bold text-red-400">Authentication error</h1>
        <p className="text-white/50 mt-2">The sign-in link may have expired. Please try again.</p>
        <a href="/auth/signin" className="mt-4 inline-block text-amber-500 hover:underline">
          Try again →
        </a>
      </div>
    </div>
  );
}
