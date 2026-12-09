import React, { useId, useRef, useState } from 'react';
import { trackConversionEvent } from '../utils/analytics';
import { trackMetaLead } from '../utils/metaPixel';
import { InquirySubmitError, submitInquiryForm } from '../utils/inquiryClient';
import { validateInquiryForm, type Lang } from '../utils/siteRouter';

export interface InquirySuccessPayload {
  inquiryId: string;
  serviceName?: string;
}

interface InquiryFormProps {
  lang: Lang;
  source: string;
  serviceName?: string;
  onSuccess: (payload: InquirySuccessPayload) => void;
}

export const InquiryForm: React.FC<InquiryFormProps> = ({
  lang,
  source,
  serviceName,
  onSuccess,
}) => {
  const isEn = lang === 'en';
  const uid = useId();
  const nameId = `inquiry-name-${uid}`;
  const emailId = `inquiry-email-${uid}`;
  const messageId = `inquiry-message-${uid}`;
  const honeypotId = `inquiry-website-${uid}`;

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [website, setWebsite] = useState('');
  const [errors, setErrors] = useState<{ email?: string; message?: string }>({});
  const [submitting, setSubmitting] = useState(false);
  const [serverError, setServerError] = useState('');
  const submittingRef = useRef(false);
  const formLoadedAtRef = useRef<number>(Date.now());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submittingRef.current) return;

    setServerError('');
    const result = validateInquiryForm({ name, email, message }, lang);
    if (!result.valid) {
      setErrors(result.errors);
      return;
    }

    setErrors({});
    submittingRef.current = true;
    setSubmitting(true);
    try {
      const submitted = await submitInquiryForm({
        name,
        email,
        message,
        lang,
        source,
        serviceName,
        website,
        formLoadedAt: formLoadedAtRef.current,
      });
      try {
        trackConversionEvent('generate_lead', {
          form_source: source,
          inquiry_id: submitted.inquiryId,
          lang,
        });
      } catch {
        // Isolate analytics errors from Meta Pixel and redirect flow
      }
      try {
        trackMetaLead({
          inquiryId: submitted.inquiryId,
          serviceName,
          source,
        });
      } catch {
        // Isolate Meta Pixel errors from Google Ads and redirect flow
      }
      onSuccess({
        inquiryId: submitted.inquiryId,
        serviceName,
      });
    } catch (err) {
      submittingRef.current = false;
      setSubmitting(false);
      if (err instanceof InquirySubmitError) {
        setServerError(err.message);
      } else {
        setServerError(
          isEn
            ? 'Could not send your message. Please try again or email varosligetimuterem@gmail.com.'
            : 'Az üzenet küldése sikertelen volt. Kérjük, próbáld újra vagy írj a varosligetimuterem@gmail.com címre.'
        );
      }
    }
  };

  return (
    <div>
      <p className="font-serif-body text-[21px] leading-[1.45] text-[#3e3e3e] mb-6">
        {isEn ? (
          <>
            Dear Visitor!
            <br />
            If you have any questions or comments, please fill out the
            form below. I’ll answer as soon as I can.
            <br />
            Varga Zsófia
          </>
        ) : (
          <>
            Kedves látogató!
            <br />
            Bármi kérdésed vagy észrevételed lenne kérlek töltsd ki az
            alábbi űrlapot. Leveledre válaszolok amint tudok.
            <br />
            Varga Zsófia
          </>
        )}
      </p>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {/* Invisible anti-spam honeypot */}
        <div className="sr-only" aria-hidden="true">
          <label htmlFor={honeypotId}>Website</label>
          <input
            id={honeypotId}
            name="website"
            type="text"
            tabIndex={-1}
            autoComplete="off"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label
              htmlFor={nameId}
              className="block font-serif-body text-[17px] text-[#3e3e3e] mb-1"
            >
              {isEn ? 'Name' : 'Név'}
            </label>
            <input
              id={nameId}
              name="name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
            />
          </div>
          <div>
            <label
              htmlFor={emailId}
              className="block font-serif-body text-[17px] text-[#3e3e3e] mb-1"
            >
              Email <span className="text-[#d80004]">*</span>
            </label>
            <input
              id={emailId}
              name="email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
            />
            {errors.email && (
              <p className="mt-1 text-[14px] font-heading text-[#d80004]">
                {errors.email}
              </p>
            )}
          </div>
        </div>

        <div>
          <label
            htmlFor={messageId}
            className="block font-serif-body text-[17px] text-[#3e3e3e] mb-1"
          >
            {isEn ? 'Message' : 'Üzenet'}{' '}
            <span className="text-[#d80004]">*</span>
          </label>
          <textarea
            id={messageId}
            name="message"
            rows={4}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full border border-[#cbd5e0] rounded-[3px] px-3 py-2 text-[18px] font-serif-body text-[#3e3e3e] bg-white focus:outline-none focus:border-[#1283c0]"
          />
          {errors.message && (
            <p className="mt-1 text-[14px] font-heading text-[#d80004]">
              {errors.message}
            </p>
          )}
        </div>

        {serverError && (
          <p role="alert" className="text-[15px] font-heading text-[#d80004]">
            {serverError}
          </p>
        )}

        <div>
          <button
            type="submit"
            disabled={submitting}
            className="bg-[#ce0508] hover:bg-[#940507] disabled:opacity-60 text-white font-heading font-bold text-[18px] uppercase px-5 py-2.5 transition-colors cursor-pointer"
          >
            {submitting
              ? isEn
                ? 'Sending...'
                : 'Küldés folyamatban...'
              : isEn
                ? 'Send'
                : 'Elküld'}
          </button>
        </div>
      </form>
    </div>
  );
};
