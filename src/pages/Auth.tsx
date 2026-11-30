
import {
  useState,
  useEffect,
  type FormEvent,
  type ReactNode,
} from 'react'

import {
  Link,
  useNavigate,
  useSearchParams,
} from 'react-router-dom'

import {
  ArrowRight,
  Eye,
  EyeOff,
  ShieldCheck,
  Mail,
  CheckCircle2,
} from 'lucide-react'

import { useAuth } from '../lib/auth'

import {
  authApi,
  CLIENT_TYPE,
  type AccountType,
  type OTPPurpose,
} from '../lib/api'

import { Button, Notice } from '../components/UI'

// --------------------------------------------------
// LOGIN
// --------------------------------------------------

export function Login() {
  const [params] = useSearchParams()
  const navigate = useNavigate()
  const { signIn } = useAuth()

  const [type, setType] = useState<AccountType>('CUSTOMER')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')

    try {
      await signIn(email, password, type)

      navigate(
        type === 'WORKER'
          ? '/worker/dashboard'
          : params.get('next') || '/account'
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to log in.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to continue with FindWorker."
    >
      <div className="role-switch">
        <button
          className={type === 'CUSTOMER' ? 'selected' : ''}
          onClick={() => setType('CUSTOMER')}
          type="button"
        >
          I'm looking for a worker
        </button>

        <button
          className={type === 'WORKER' ? 'selected' : ''}
          onClick={() => setType('WORKER')}
          type="button"
        >
          I'm a worker
        </button>
      </div>

      {error && <Notice>{error}</Notice>}

      <form className="form-stack" onSubmit={submit}>
        <label>
          Email address
          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            placeholder="you@example.com"
            autoComplete="email"
            required
          />
        </label>

        <label>
          Password

          <div className="password-wrap">
            <input
              type={show ? 'text' : 'password'}
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            <button
              type="button"
              aria-label={show ? 'Hide password' : 'Show password'}
              onClick={() => setShow(!show)}
            >
              {show ? <EyeOff /> : <Eye />}
            </button>
          </div>
        </label>

        <div className="form-meta">
          <span>Use your registered email and password.</span>
          <Link to="/forgot-password">Forgot password?</Link>
        </div>

        <Button
          loading={busy}
          className="btn-block"
          type="submit"
        >
          Log in <ArrowRight size={17} />
        </Button>
      </form>

      <p className="auth-bottom">
        New to FindWorker? <Link to="/register">Create an account</Link>
      </p>
    </AuthShell>
  )
}

// --------------------------------------------------
// REGISTRATION
// --------------------------------------------------

type RegistrationStage = 'FORM' | 'OTP' | 'VERIFIED'

export function Register() {
  const [type, setType] = useState<AccountType>('CUSTOMER')

  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')

  const [stage, setStage] = useState<RegistrationStage>('FORM')

  const [challengeId, setChallengeId] = useState('')
  const [otp, setOtp] = useState('')
  const [otpPurpose, setOtpPurpose] = useState<OTPPurpose>('VERIFY_EMAIL')

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const [countdown, setCountdown] = useState(0)

  // ------------------------------------------------
  // OTP RESEND COUNTDOWN
  // ------------------------------------------------

  useEffect(() => {
    if (stage !== 'OTP' || countdown <= 0) {
      return
    }

    const timer = window.setInterval(() => {
      setCountdown(current => Math.max(0, current - 1))
    }, 1000)

    return () => window.clearInterval(timer)
  }, [stage, countdown])

  // ------------------------------------------------
  // REQUEST OTP
  // ------------------------------------------------

  const requestVerificationOtp = async (
    purpose: OTPPurpose,
    destination: string
  ) => {
    const { data } = await authApi.requestOtp({
      account_type: type,
      destination,
      purpose,
      client_type: CLIENT_TYPE,
    })

    if (!data.challenge_id) {
      throw new Error('The server did not return an OTP challenge ID.')
    }

    setChallengeId(data.challenge_id)
    setOtpPurpose(purpose)
    setOtp('')
    setCountdown(60)
    setStage('OTP')
  }

  // ------------------------------------------------
  // REGISTER ACCOUNT
  // ------------------------------------------------

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    setBusy(true)
    setError('')
    setSuccess('')

    try {
      const payload: {
        account_type: AccountType
        email?: string
        phone?: string
        password?: string
      } = {
        account_type: type,
      }

      if (email.trim()) {
        payload.email = email.trim()
        payload.password = password
      }

      if (phone.trim()) {
        payload.phone = phone.trim()
      }

      await authApi.register(payload)

      // Verify email when available; otherwise verify phone.
      const destination = email.trim() || phone.trim()

      const purpose: OTPPurpose = email.trim()
        ? 'VERIFY_EMAIL'
        : 'VERIFY_PHONE'

      await requestVerificationOtp(purpose, destination)

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to register. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // VERIFY OTP
  // ------------------------------------------------

  const verifyOtp = async (e: FormEvent) => {
    e.preventDefault()

    if (otp.length !== 6) {
      setError('Please enter the complete six-digit OTP.')
      return
    }

    setBusy(true)
    setError('')

    try {
      await authApi.verifyOtp({
        challenge_id: challengeId,
        otp,
        client_type: CLIENT_TYPE,
      })

      setStage('VERIFIED')
      setSuccess('Your contact details have been verified successfully.')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Invalid or expired OTP. Please try again.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // RESEND OTP
  // ------------------------------------------------

  const resendOtp = async () => {
    if (countdown > 0 || busy) {
      return
    }

    setBusy(true)
    setError('')

    try {
      const destination = email.trim() || phone.trim()

      await requestVerificationOtp(
        otpPurpose,
        destination
      )

      setSuccess('A new verification code has been requested.')

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to resend OTP.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // FORM SCREEN
  // ------------------------------------------------

  if (stage === 'FORM') {
    return (
      <AuthShell
        title="Create your account"
        subtitle="A few details to get you started."
      >
        <div className="role-switch">
          <button
            type="button"
            className={type === 'CUSTOMER' ? 'selected' : ''}
            onClick={() => setType('CUSTOMER')}
          >
            Customer
          </button>

          <button
            type="button"
            className={type === 'WORKER' ? 'selected' : ''}
            onClick={() => setType('WORKER')}
          >
            Worker
          </button>
        </div>

        {error && <Notice>{error}</Notice>}

        <form className="form-stack" onSubmit={submit}>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required={!phone}
            />
          </label>

          <label>
            Phone number with country code
            <input
              type="tel"
              value={phone}
              onChange={e => setPhone(e.target.value)}
              placeholder="+919876543210"
              autoComplete="tel"
              required={!email}
            />
          </label>

          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="At least 8 characters"
              minLength={8}
              autoComplete="new-password"
              required={!!email}
            />
          </label>

          <p className="field-hint">
            Provide an email and password, a phone number, or both.
            Phone numbers must include the country code.
            We'll send a verification code to your email or phone.
          </p>

          <Button
            loading={busy}
            className="btn-block"
            type="submit"
          >
            Create account <ArrowRight size={17} />
          </Button>
        </form>

        <p className="auth-bottom">
          Already registered? <Link to="/login">Log in</Link>
        </p>
      </AuthShell>
    )
  }

  // ------------------------------------------------
  // OTP SCREEN
  // ------------------------------------------------

  if (stage === 'OTP') {
    const destination = email.trim() || phone.trim()

    return (
      <AuthShell
        title="Verify your account"
        subtitle="Enter the verification code we requested for your account."
      >
        <div className="otp-header">
          <div className="otp-icon">
            <Mail size={27} />
          </div>

          <p>
            We've requested a six-digit verification code for:
          </p>

          <strong>{destination}</strong>
        </div>

        {error && <Notice>{error}</Notice>}

        {success && <Notice kind="success">{success}</Notice>}

        <form className="form-stack" onSubmit={verifyOtp}>
          <label>
            Verification code

            <input
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={otp}
              onChange={e =>
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))
              }
              placeholder="Enter 6-digit OTP"
              required
            />
          </label>

          <Button
            loading={busy}
            className="btn-block"
            type="submit"
            disabled={otp.length !== 6 || busy}
          >
            Verify account <ArrowRight size={17} />
          </Button>
        </form>

        <div className="otp-resend">
          {countdown > 0 ? (
            <p>
              You can request another code in{' '}
              <strong>
                {Math.floor(countdown / 60)}:
                {String(countdown % 60).padStart(2, '0')}
              </strong>
            </p>
          ) : (
            <button
              type="button"
              onClick={resendOtp}
              disabled={busy}
            >
              Resend verification code
            </button>
          )}
        </div>

        <p className="auth-bottom">
          <button
            type="button"
            className="auth-text-button"
            onClick={() => {
              setStage('FORM')
              setOtp('')
              setError('')
              setSuccess('')
            }}
          >
            Back to registration
          </button>
        </p>
      </AuthShell>
    )
  }

  // ------------------------------------------------
  // VERIFICATION SUCCESS SCREEN
  // ------------------------------------------------

  return (
    <AuthShell
      title="Account verified!"
      subtitle="Your FindWorker account is ready."
    >
      <div className="verification-success">
        <CheckCircle2 size={58} />

        <h2>Verification successful</h2>

        <p>
          {success || 'Your contact details have been verified.'}
        </p>

        <p className="field-hint">
          You can now log in using your registered credentials.
        </p>
      </div>

      <Link to="/login" className="btn btn-block">
        Continue to login <ArrowRight size={17} />
      </Link>
    </AuthShell>
  )
}

// --------------------------------------------------
// AUTH SHELL
// --------------------------------------------------

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle: string
  children: ReactNode
}) {
  return (
    <div className="auth-page">
      <div className="auth-aside">
        <div className="auth-aside-inner">
          <span className="eyebrow">
            LOCAL SKILLS. REAL CONNECTIONS.
          </span>

          <h2>
            Good work starts with the right person.
          </h2>

          <p>
            FindWorker helps people and local professionals
            take the next step, together.
          </p>

          <div className="auth-promise">
            <ShieldCheck />
            <span>
              Simple, clear and designed around your needs.
            </span>
          </div>
        </div>
      </div>

      <div className="auth-main">
        <div className="auth-card">
          <Link to="/" className="auth-brand">
            <img
              src="/assets/findworker-logo.png"
              alt="FindWorker"
            />
          </Link>

          <h1>{title}</h1>

          <p className="auth-subtitle">{subtitle}</p>

          {children}
        </div>
      </div>
    </div>
  )
}

// --------------------------------------------------
// FORGOT PASSWORD
// --------------------------------------------------

export function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    setBusy(true)
    setError('')
    setMessage('')

    try {
      await authApi.requestOtp({
        account_type: 'CUSTOMER',
        destination: email,
        purpose: 'PASSWORD_RESET',
        client_type: CLIENT_TYPE,
      })

      setMessage(
        'If the account is eligible, a password reset code will be requested. The password reset verification and update endpoints still need to be implemented in the backend.'
      )

    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to request reset.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <AuthShell
      title="Reset your password"
      subtitle="Request a password reset code for your registered email."
    >
      {error && <Notice>{error}</Notice>}

      {message && <Notice kind="info">{message}</Notice>}

      <form className="form-stack" onSubmit={submit}>
        <label>
          Email address

          <input
            type="email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            required
            placeholder="you@example.com"
          />
        </label>

        <Button
          loading={busy}
          className="btn-block"
          type="submit"
        >
          Request reset code <ArrowRight size={17} />
        </Button>
      </form>

      <p className="auth-bottom">
        <Link to="/login">Back to log in</Link>
      </p>
    </AuthShell>
  )
}
