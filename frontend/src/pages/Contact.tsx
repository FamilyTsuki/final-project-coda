import { useState, type FormEvent } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../context/AuthContext'
import { sendContactMessage } from '../services/colony'
import { errorMessage } from '../services/http'
import type { ContactSubject } from '../types/colony'
import { PageHeader } from '../components/ui/PageHeader'
import { CopperPanel } from '../components/ui/CopperPanel'
import { Button } from '../components/ui/Button'
import { CheckboxField, SelectField, TextAreaField, TextField } from '../components/ui/FormFields'
import { ConsentNotice } from '../components/ui/ConsentNotice'
import { StatusMessage } from '../components/ui/StatusMessage'
import '../assets/css/colony.css'

const MAX_LENGTH = 1000
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const ORDER_PATTERN = /^CV-\d{4}-\d{4}$/i

const SUBJECTS = [
  { value: 'commande', label: 'Réclamation sur une commande' },
  { value: 'produit', label: 'Question sur un produit' },
  { value: 'compte', label: 'Mon compte citoyen' },
  { value: 'autre', label: 'Autre demande' },
] as const satisfies readonly { value: ContactSubject; label: string }[]

const FAQ = [
  {
    question: 'Comment suivre ma commande ?',
    answer: 'Chaque étape de votre commande apparaît dans le Journal des survivants et sur votre facture.',
  },
  {
    question: 'Puis-je payer en troc ?',
    answer: 'Oui : choisissez « Troc » à l’étape de paiement, l’échange sera validé au guichet.',
  },
  {
    question: 'Pourquoi les prix changent-ils ?',
    answer: 'La bourse du cuivre ajuste les prix selon les consultations et les achats de la colonie.',
  },
  {
    question: 'Comment devenir éditeur ?',
    answer: 'Écrivez-nous en choisissant « Mon compte citoyen » : le Grand Conseil étudie chaque demande.',
  },
] as const

type FormValues = {
  nom: string
  email: string
  sujet: ContactSubject
  contenu: string
  numero: string
  consentement: boolean
}

type FormErrors = Partial<Record<keyof FormValues, string>>

function isSubject(value: string): value is ContactSubject {
  return SUBJECTS.some((subject) => subject.value === value)
}

function validate(values: FormValues): FormErrors {
  const errors: FormErrors = {}
  if (values.nom.trim().length < 2) errors.nom = 'Indiquez votre nom.'
  if (!EMAIL_PATTERN.test(values.email.trim())) errors.email = 'Adresse de télégraphe invalide.'
  if (values.contenu.trim().length < 10) errors.contenu = 'Votre missive doit contenir au moins 10 caractères.'
  if (values.numero.trim() && !ORDER_PATTERN.test(values.numero.trim())) errors.numero = 'Format attendu : CV-2026-0142.'
  if (!values.consentement) errors.consentement = 'Votre accord est nécessaire pour traiter la demande.'
  return errors
}

export function Contact() {
  const { user } = useAuth()
  const [values, setValues] = useState<FormValues>(() => ({
    nom: user?.pseudo ?? '',
    email: user?.email ?? '',
    sujet: 'commande',
    contenu: '',
    numero: '',
    consentement: false,
  }))
  const [errors, setErrors] = useState<FormErrors>({})
  const [pending, setPending] = useState(false)
  const [result, setResult] = useState<{ tone: 'success' | 'error'; text: string } | null>(null)

  const update = <K extends keyof FormValues>(key: K, value: FormValues[K]) =>
    setValues((previous) => ({ ...previous, [key]: value }))

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)
    setResult(null)
    if (Object.keys(found).length > 0) return
    setPending(true)
    try {
      await sendContactMessage({
        nom: values.nom.trim(),
        email: values.email.trim(),
        sujet: values.sujet,
        contenu: values.contenu.trim(),
        numero_commande: values.numero.trim() ? values.numero.trim().toUpperCase() : null,
        consentement: values.consentement,
      })
      setResult({ tone: 'success', text: 'Missive envoyée — copie dans votre boîte mail.' })
      setValues((previous) => ({ ...previous, contenu: '', numero: '', consentement: false }))
    } catch (caught) {
      setResult({ tone: 'error', text: errorMessage(caught) })
    } finally {
      setPending(false)
    }
  }

  return (
    <section className="contact" aria-labelledby="contact-title">
      <PageHeader kicker="Contact · missives au comptoir" title="Bureau de poste" titleId="contact-title" />

      <div className="contact__layout">
        <CopperPanel title="Écrire une missive">
          <form className="form-grid" onSubmit={handleSubmit} noValidate>
            <div className="form-grid form-grid--2">
              <TextField
                label="Votre nom"
                name="nom"
                autoComplete="name"
                required
                value={values.nom}
                error={errors.nom}
                onChange={(event) => update('nom', event.target.value)}
              />
              <TextField
                label="Adresse de télégraphe (email)"
                name="email"
                type="email"
                autoComplete="email"
                required
                value={values.email}
                error={errors.email}
                onChange={(event) => update('email', event.target.value)}
              />
            </div>
            <SelectField
              label="Objet"
              name="sujet"
              options={SUBJECTS}
              value={values.sujet}
              onChange={(event) => {
                if (isSubject(event.target.value)) update('sujet', event.target.value)
              }}
            />
            <TextAreaField
              label="Message"
              name="contenu"
              required
              maxLength={MAX_LENGTH}
              value={values.contenu}
              error={errors.contenu}
              hint={`${values.contenu.length} / ${MAX_LENGTH}`}
              onChange={(event) => update('contenu', event.target.value)}
            />
            <TextField
              label="N° de commande à joindre (optionnel)"
              name="numero"
              placeholder="CV-2026-0142"
              value={values.numero}
              error={errors.numero}
              onChange={(event) => update('numero', event.target.value)}
            />
            <CheckboxField
              checked={values.consentement}
              required
              aria-invalid={errors.consentement ? true : undefined}
              onChange={(event) => update('consentement', event.target.checked)}
            >
              J’accepte que mon nom et mon adresse email soient utilisés uniquement pour répondre à cette missive.
            </CheckboxField>
            {errors.consentement && (
              <p className="field__error" role="alert">
                {errors.consentement}
              </p>
            )}
            <ConsentNotice purpose="répondre à votre missive" />
            <Button type="submit" size="lg" disabled={pending}>
              {pending ? 'Télégraphe en cours…' : 'Télégraphier la missive'}
            </Button>
            {result && <StatusMessage tone={result.tone}>{result.text}</StatusMessage>}
          </form>
        </CopperPanel>

        <div className="contact__aside">
          <CopperPanel as="aside" title="Le guichet">
            <p>
              Réponse sous 2 quarts
              <br />
              <span className="contact__muted">(du lundi au samedi, 06:00 – 22:00)</span>
            </p>
            <p>
              Galerie centrale, comptoir n° 3
              <br />
              <span className="contact__muted">Zone franche — sous la tour d’eau</span>
            </p>
            <p className="contact__urgent">
              Urgence soufre ?{' '}
              <Link to="/moniteur" className="text-link">
                Moniteur
              </Link>
            </p>
          </CopperPanel>
          <CopperPanel as="aside" title="Questions fréquentes">
            <div className="faq">
              {FAQ.map((item) => (
                <details key={item.question} className="faq__item">
                  <summary>{item.question}</summary>
                  <p>{item.answer}</p>
                </details>
              ))}
            </div>
          </CopperPanel>
        </div>
      </div>
    </section>
  )
}
