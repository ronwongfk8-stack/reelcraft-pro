import { CtaConfig, CtaType } from '../types';

export interface CtaTypeOption {
  value: CtaType;
  label: string;
  headline: string;
  contactLabel: string;
  contactPlaceholder: string;
  subline: string;
}

export const CTA_TYPE_OPTIONS: CtaTypeOption[] = [
  { value: 'call', label: 'Call Us', headline: 'Call Us Today', contactLabel: 'Phone number', contactPlaceholder: '+60 12-345 6789', subline: 'Speak to us today' },
  { value: 'whatsapp', label: 'WhatsApp Us', headline: 'WhatsApp Us', contactLabel: 'WhatsApp number', contactPlaceholder: '+60 12-345 6789', subline: 'Message us anytime' },
  { value: 'email', label: 'Email Us', headline: 'Email Us', contactLabel: 'Email address', contactPlaceholder: 'hello@yourcompany.com', subline: 'Send us your enquiry' },
  { value: 'website', label: 'Visit Our Website', headline: 'Visit Our Website', contactLabel: 'Website link', contactPlaceholder: 'www.yourcompany.com', subline: 'See more details online' },
  { value: 'message', label: 'Leave Us a Message', headline: 'Leave Us a Message', contactLabel: 'Where to reach you (phone, email or link)', contactPlaceholder: 'hello@yourcompany.com', subline: "We'd love to hear from you" },
  { value: 'custom', label: 'Custom Message', headline: '', contactLabel: 'Contact details (optional)', contactPlaceholder: 'Phone, email or website', subline: '' },
];

export const DEFAULT_CTA: CtaConfig = {
  enabled: false,
  type: 'call',
  headline: CTA_TYPE_OPTIONS[0].headline,
  contact: '',
  subline: CTA_TYPE_OPTIONS[0].subline,
  durationSeconds: 3,
};
