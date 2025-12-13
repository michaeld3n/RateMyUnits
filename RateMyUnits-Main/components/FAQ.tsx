'use client';

import { useTheme } from '@/contexts/ThemeContext';

export default function FAQ() {
  const { theme } = useTheme();

  const faqs = [
    {
      question: "What can I review?",
      answer: "You can review any university unit/course you've completed. We currently support units from the University of Sydney, University of Auckland, and University of New South Wales. Each review requires verification through your student email or ID to ensure authenticity."
    },
    {
      question: "How are category scores calculated?",
      answer: "Each category score is the average of all approved reviews for that unit. Reviewers rate each category from 1-5 stars. The system calculates the mean of all ratings for each category separately. Categories include: Instructional Clarity, Workload, Difficulty, Assessment Fairness, Support & Access, and Value for Effort."
    },
    {
      question: "What is the overall score?",
      answer: "The overall score is a separate rating (1-5 stars) that reviewers provide to capture their general experience with the unit. It's not calculated from the category scores—it's an independent rating that reflects the reviewer's holistic assessment of the unit."
    },
    {
      question: "Why is my review pending?",
      answer: "All reviews go through a moderation process to ensure they follow our community guidelines. We check for inappropriate language, spam, and adherence to our standards. Most reviews are approved within 24-48 hours. Pending reviews are not visible to other users until approved."
    },
    {
      question: "Can I edit or delete my review?",
      answer: "Once submitted, reviews cannot be edited to maintain the integrity of the review system. However, you can contact us through the contact form to request review removal if you have a valid reason. For future submissions, please review your content carefully before submitting."
    },
    {
      question: "What is Postgrad White/Black?",
      answer: "These are optional tags that indicate the level of postgraduate coursework. 'Postgrad White' typically refers to coursework masters units, while 'Postgrad Black' refers to research-intensive or PhD-level units. These tags help students identify the academic level and expectations of the unit."
    },
    {
      question: "How do likes work?",
      answer: "Users can like helpful reviews to surface the most valuable feedback. Each IP address can only like a review once to prevent manipulation. Likes help other students identify the most useful reviews and reward reviewers who provide detailed, helpful feedback."
    },
    {
      question: "How is abuse prevented?",
      answer: "We have several safeguards: (1) Student verification required via email or ID, (2) All reviews are moderated before publication, (3) One like per IP address, (4) Community guidelines enforcement, (5) Reporting system for inappropriate content, and (6) Regular monitoring for spam or malicious activity."
    }
  ];

  return (
    <div className="space-y-4">
      {faqs.map((faq, index) => (
        <details
          key={index}
          className={`group rounded-xl border-2 overflow-hidden transition-all ${
            theme === 'dark'
              ? 'bg-slate-800/50 border-slate-700 hover:border-slate-600'
              : 'bg-white border-gray-200 hover:border-blue-300'
          }`}
        >
          <summary
            className={`cursor-pointer p-5 font-semibold text-lg list-none flex items-center justify-between transition-all ${
              theme === 'dark'
                ? 'text-white hover:bg-slate-700/50'
                : 'text-gray-900 hover:bg-blue-50'
            }`}
          >
            <span className="flex items-start gap-3">
              <span className={`text-2xl flex-shrink-0 ${
                theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
              }`}>
                Q
              </span>
              <span>{faq.question}</span>
            </span>
            <span
              className={`ml-4 text-2xl transition-transform group-open:rotate-180 ${
                theme === 'dark' ? 'text-gray-400' : 'text-gray-500'
              }`}
            >
              ▼
            </span>
          </summary>
          <div
            className={`px-5 pb-5 pt-2 ${
              theme === 'dark' ? 'text-gray-300' : 'text-gray-700'
            }`}
          >
            <div className="pl-11">
              <span className={`font-semibold ${
                theme === 'dark' ? 'text-green-400' : 'text-green-600'
              }`}>
                A:{' '}
              </span>
              {faq.answer}
            </div>
          </div>
        </details>
      ))}
    </div>
  );
}
