
import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { useAuth } from '../lib/auth'
import {
  ArrowRight,
  Save,
  Plus,
  X,
  BriefcaseBusiness,
  UserRound,
  Clock3,
  IndianRupee,
} from 'lucide-react'

import { Button, Loading, Notice } from '../components/UI'

import {
  authApi,
  catalogApi,
  workerApi,
  type ServiceCategory,
  type WorkerProfile,
} from '../lib/api'

// --------------------------------------------------
// WORKER REGISTRATION
// --------------------------------------------------

export function WorkerJoin() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [phone, setPhone] = useState('')

  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const submit = async (e: FormEvent) => {
    e.preventDefault()

    setBusy(true)
    setError('')
    setSuccess('')

    try {
      const payload: {
        account_type: 'WORKER'
        email?: string
        phone?: string
        password?: string
      } = {
        account_type: 'WORKER',
      }

      if (email) {
        payload.email = email
        payload.password = password
      }

      if (phone) {
        payload.phone = phone
      }

      const { data } = await authApi.register(payload)

      setSuccess(
        `Account created (${data.account_id}). Contact verification is required before login. Then complete your worker profile.`
      )
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Unable to create account.'
      )
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="page-wrap">
      <div className="container join-layout">

        <div className="join-copy">
          <span className="eyebrow eyebrow-light">
            FOR SKILLED PROFESSIONALS
          </span>

          <h1>Let your skills open new doors.</h1>

          <p>
            Set up a worker account, add your professional details
            and choose the services you offer.
          </p>

          <div className="join-benefits">
            <span>
              <UserRound />
              A profile that introduces your work
            </span>

            <span>
              <BriefcaseBusiness />
              Choose your service categories
            </span>

            <span>
              <Clock3 />
              Manage your availability
            </span>
          </div>
        </div>

        <div className="surface-card join-form">
          <h2>Create a worker account</h2>

          <p>
            Start with your login details. You can build your worker
            profile after signing in.
          </p>

          {error && <Notice>{error}</Notice>}

          {success && (
            <Notice kind="success">
              {success} <Link to="/login">Log in now</Link>
            </Notice>
          )}

          <form className="form-stack" onSubmit={submit}>

            <label>
              Email address

              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="you@example.com"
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
                required={!email}
              />
            </label>

            <label>
              Password

              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                minLength={8}
                placeholder="At least 8 characters"
                required={!!email}
              />
            </label>

            <Button
              loading={busy}
              className="btn-block"
              type="submit"
            >
              Create worker account
              <ArrowRight />
            </Button>

          </form>
        </div>

      </div>
    </div>
  )
}

// --------------------------------------------------
// WORKER DASHBOARD
// --------------------------------------------------

export function WorkerDashboard() {
  const { account, loading: authLoading } = useAuth()

  const [profile, setProfile] = useState<WorkerProfile | null>(null)

  const [categories, setCategories] = useState<ServiceCategory[]>([])
  const [selected, setSelected] = useState<string[]>([])

  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')

  const [pricing, setPricing] = useState({
    pricing_type: 'daily' as 'daily' | 'hourly' | 'fixed',
    amount: '',
    currency: 'INR',
    notes: '',
  })

  const [available, setAvailable] = useState(true)

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)

  const [error, setError] = useState('')
  const [message, setMessage] = useState('')

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [experience, setExperience] = useState('0')

  // ------------------------------------------------
  // LOAD WORKER DATA
  // ------------------------------------------------

  const load = async () => {
    setLoading(true)
    setError('')

    try {
      const [
        p,
        c,
        wc,
        s,
        a,
        price,
      ] = await Promise.allSettled([
        workerApi.profile(),
        catalogApi.categories(),
        workerApi.categories(),
        workerApi.skills(),
        workerApi.availability(),
        workerApi.pricing(),
      ])

      if (p.status === 'fulfilled') {
        setProfile(p.value.data)
        setName(p.value.data.full_name)
        setBio(p.value.data.bio || '')
        setExperience(
          String(p.value.data.experience_years)
        )
      } else {
        setProfile(null)
      }

      if (c.status === 'fulfilled') {
        setCategories(c.value.data)
      }

      if (wc.status === 'fulfilled') {
        setSelected(
          wc.value.data.map(x => x.id)
        )
      }

      if (s.status === 'fulfilled') {
        setSkills(s.value.data.skills)
      }

      if (a.status === 'fulfilled') {
        setAvailable(a.value.data.is_available)
      }

      if (price.status === 'fulfilled') {
        setPricing({
          pricing_type: price.value.data.pricing_type as
            'daily' | 'hourly' | 'fixed',
          amount: String(price.value.data.amount),
          currency: price.value.data.currency,
          notes: price.value.data.notes || '',
        })
      }

      if (
        p.status === 'rejected' &&
        !String(p.reason)
          .toLowerCase()
          .includes('profile not found')
      ) {
        throw p.reason
      }

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to load dashboard.'
      )
    } finally {
      setLoading(false)
    }
  }

useEffect(() => {
  if (authLoading) {
    return
  }

  if (account?.account_type !== 'WORKER') {
    setLoading(false)
    return
  }

  void load()
}, [authLoading, account?.account_type])

  // ------------------------------------------------
  // SAVE WORKER PROFILE
  // ------------------------------------------------

  const saveProfile = async (e: FormEvent) => {
    e.preventDefault()

    setBusy(true)
    setError('')
    setMessage('')

    try {
      const payload = {
        full_name: name,
        bio,
        experience_years: Number(experience),
      }

      const res = profile
        ? await workerApi.updateProfile(payload)
        : await workerApi.createProfile(payload)

      setProfile(res.data)
      setMessage('Your profile has been saved.')

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save profile.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // SAVE SERVICE CATEGORIES
  // ------------------------------------------------

  const saveCategories = async () => {
    setBusy(true)
    setError('')

    try {
      await workerApi.setCategories(selected)
      setMessage('Service categories updated.')

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save categories.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // SAVE SKILLS
  // ------------------------------------------------

  const saveSkills = async () => {
    setBusy(true)
    setError('')

    try {
      await workerApi.setSkills(skills)
      setMessage('Skills updated.')

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save skills.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // SAVE PRICING
  // ------------------------------------------------

  const savePrice = async (e: FormEvent) => {
    e.preventDefault()

    setBusy(true)
    setError('')

    try {
      await workerApi.setPricing({
        ...pricing,
        amount: Number(pricing.amount),
      })

      setMessage('Pricing updated.')

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to save pricing.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // UPDATE AVAILABILITY
  // ------------------------------------------------

  const toggle = async () => {
    setBusy(true)

    try {
      await workerApi.setAvailabilityStatus(!available)

      setAvailable(!available)
      setMessage('Availability updated.')

    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : 'Unable to update availability.'
      )
    } finally {
      setBusy(false)
    }
  }

  // ------------------------------------------------
  // LOADING STATE
  // ------------------------------------------------

if (!authLoading && account?.account_type !== 'WORKER') {
  return <Navigate to={account ? '/account' : '/login'} replace />
}

  if (loading) {
    return (
      <div className="page-wrap">
        <div className="container">
          <Loading label="Loading your worker dashboard" />
        </div>
      </div>
    )
  }

  // ------------------------------------------------
  // DASHBOARD UI
  // ------------------------------------------------

  return (
    <div className="page-wrap">
      <div className="container dashboard">

        <div className="dashboard-heading">

          <div>
            <span className="eyebrow eyebrow-light">
              WORKER SPACE
            </span>

            <h1>Your professional profile</h1>

            <p>
              Keep your details up to date so customers can
              understand the work you offer.
            </p>
          </div>

          <span
            className={`availability-pill ${
              available ? 'on' : 'off'
            }`}
          >
            <i />
            {available ? 'Available' : 'Unavailable'}
          </span>

        </div>

        {error && <Notice>{error}</Notice>}

        {message && (
          <Notice kind="success">{message}</Notice>
        )}

        {!profile && (
          <Notice kind="info">
            You haven't created a worker profile yet.
            Complete the profile form below to unlock worker features.
          </Notice>
        )}

        <div className="dashboard-grid">

          {/* BASIC PROFILE */}

          <section className="surface-card dashboard-card">

            <div className="card-title">
              <UserRound />

              <div>
                <h2>Basic profile</h2>
                <p>Introduce yourself and your experience.</p>
              </div>
            </div>

            <form
              className="form-stack"
              onSubmit={saveProfile}
            >

              <label>
                Full name

                <input
                  value={name}
                  onChange={e => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </label>

              <label>
                About your work

                <textarea
                  rows={4}
                  value={bio}
                  onChange={e => setBio(e.target.value)}
                  placeholder="Describe the work you do and what customers should know."
                />
              </label>

              <label>
                Years of experience

                <input
                  type="number"
                  min="0"
                  max="60"
                  value={experience}
                  onChange={e => setExperience(e.target.value)}
                />
              </label>

              <Button loading={busy} type="submit">
                <Save size={16} />
                Save profile
              </Button>

            </form>
          </section>

          {/* SERVICE CATEGORIES */}

          <section className="surface-card dashboard-card">

            <div className="card-title">
              <BriefcaseBusiness />

              <div>
                <h2>Service categories</h2>
                <p>Select the services you provide.</p>
              </div>
            </div>

            <div className="check-grid">
              {categories.map(c => (
                <label
                  className="check-option"
                  key={c.id}
                >
                  <input
                    type="checkbox"
                    checked={selected.includes(c.id)}
                    onChange={e =>
                      setSelected(old =>
                        e.target.checked
                          ? [...old, c.id]
                          : old.filter(id => id !== c.id)
                      )
                    }
                  />

                  <span>{c.name}</span>
                </label>
              ))}
            </div>

            <Button
              onClick={saveCategories}
              loading={busy}
            >
              <Save size={16} />
              Save categories
            </Button>

          </section>

          {/* SKILLS */}

          <section className="surface-card dashboard-card">

            <div className="card-title">
              <SparkleIcon />

              <div>
                <h2>Skills</h2>
                <p>Add specific skills customers can look for.</p>
              </div>
            </div>

            <div className="skill-input">

              <input
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                placeholder="e.g. Pipe fitting"
                onKeyDown={e => {
                  if (e.key === 'Enter') {
                    e.preventDefault()

                    if (skillInput.trim()) {
                      setSkills([
                        ...skills,
                        skillInput.trim(),
                      ])
                    }

                    setSkillInput('')
                  }
                }}
              />

              <button
                className="btn btn-primary"
                type="button"
                onClick={() => {
                  if (skillInput.trim()) {
                    setSkills([
                      ...skills,
                      skillInput.trim(),
                    ])
                  }

                  setSkillInput('')
                }}
              >
                <Plus />
              </button>

            </div>

            <div className="tag-list">
              {skills.map((s, i) => (
                <span
                  className="skill-tag"
                  key={`${s}-${i}`}
                >
                  {s}

                  <button
                    type="button"
                    onClick={() =>
                      setSkills(
                        skills.filter((_, j) => i !== j)
                      )
                    }
                    aria-label={`Remove ${s}`}
                  >
                    <X size={13} />
                  </button>
                </span>
              ))}
            </div>

            <Button
              onClick={saveSkills}
              loading={busy}
            >
              <Save size={16} />
              Save skills
            </Button>

          </section>

          {/* PRICING */}

          <section className="surface-card dashboard-card">

            <div className="card-title">
              <IndianRupee />

              <div>
                <h2>Pricing</h2>
                <p>Set an indicative rate for your work.</p>
              </div>
            </div>

            <form
              className="form-stack"
              onSubmit={savePrice}
            >

              <label>
                Pricing type

                <select
                  value={pricing.pricing_type}
                  onChange={e =>
                    setPricing({
                      ...pricing,
                      pricing_type: e.target.value as
                        'daily' | 'hourly' | 'fixed',
                    })
                  }
                >
                  <option value="daily">Per day</option>
                  <option value="hourly">Per hour</option>
                  <option value="fixed">Fixed price</option>
                </select>
              </label>

              <label>
                Amount (INR)

                <input
                  type="number"
                  min="1"
                  step="1"
                  value={pricing.amount}
                  onChange={e =>
                    setPricing({
                      ...pricing,
                      amount: e.target.value,
                    })
                  }
                  required
                />
              </label>

              <label>
                Notes

                <textarea
                  rows={2}
                  value={pricing.notes}
                  onChange={e =>
                    setPricing({
                      ...pricing,
                      notes: e.target.value,
                    })
                  }
                  placeholder="Optional pricing details"
                />
              </label>

              <Button loading={busy} type="submit">
                <Save size={16} />
                Save pricing
              </Button>

            </form>
          </section>

          {/* AVAILABILITY */}

          <section className="surface-card dashboard-card availability-card">

            <div className="card-title">
              <Clock3 />

              <div>
                <h2>Availability</h2>
                <p>
                  Let the platform know whether you're currently available.
                </p>
              </div>
            </div>

            <div className="availability-toggle">

              <div>
                <b>
                  {available
                    ? 'Available for work'
                    : 'Not available'}
                </b>

                <span>
                  Change your current availability status.
                </span>
              </div>

              <button
                className={`switch ${
                  available ? 'active' : ''
                }`}
                onClick={toggle}
                disabled={busy}
                aria-label="Toggle availability"
                aria-pressed={available}
              >
                <i />
              </button>

            </div>

            <p className="field-hint">
              Weekly schedule editing is supported by the API;
              the current screen only changes your overall availability status.
            </p>

          </section>

        </div>
      </div>
    </div>
  )
}

// --------------------------------------------------
// SMALL UI COMPONENT
// --------------------------------------------------

function SparkleIcon() {
  return (
    <span className="sparkle-icon">✦</span>
  )
}
