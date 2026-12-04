'use client';

import { useTheme } from '@/contexts/ThemeContext';


import { motion } from 'framer-motion';
import { useState } from 'react';
import AdUnit from '@/components/AdUnit';
import { AD_SLOTS } from '@/lib/ads';

const faqs = [
	{
		category: 'General Questions',
		questions: [
			{
				q: 'What is RateMyUnits?',
				a: "RateMyUnits is a student-driven platform where university students can share honest, transparent reviews about the units (courses/subjects) they've taken. We help students make informed decisions about their academic journey by providing real experiences from past students.",
			},
			{
				q: 'Is RateMyUnits free to use?',
				a: 'Yes! RateMyUnits is completely free for all students. You can browse reviews, submit your own reviews, and access all features without any cost.',
			},
			{
				q: 'Which universities are supported?',
				a: "We currently support the University of Sydney (USYD), University of Auckland (UoA), and University of Western Australia (UWA). We're actively working to add more universities across Australia and New Zealand.",
			},
		],
	},
	{
		category: 'About Reviews',
		questions: [
			{
				q: 'How do I submit a review?',
				a: "Navigate to the unit page you want to review, click 'Write a Review,' and fill out the review form. You'll rate the unit across 12 different components covering academics and student experience, and can add additional comments about your overall experience.",
			},
			{
				q: "Can I review a unit I'm currently taking?",
				a: "Yes! You can review units you're currently enrolled in or have completed in the past. Your current perspective can be valuable for future students.",
			},
			{
				q: 'Are reviews anonymous?',
				a: "You can write a guest review under a display name or as Anonymous Student. Signed-in reviewers can use their RateMyUnits username. Your account email is private. However, we do moderate reviews to ensure they follow our Community Guidelines.",
			},
			{
				q: 'Can I edit or delete my review after submitting?',
				a: "Currently, reviews cannot be edited or deleted once submitted. Please make sure you're satisfied with your review before submitting. If you need to remove a review, please contact us through our Contact page.",
			},
		],
	},
	{
		category: 'Rating System',
		questions: [
			{
				q: 'How does the rating system work?',
				a: "Our comprehensive rating system consists of 12 individual components that capture every aspect of the unit experience:\n\n📚 Academics (6 components):\n• Teaching Quality\n• Course Content\n• Assessment Fairness\n• Resources & Materials\n• Feedback Quality\n• Learning Outcomes\n\n✨ Student Experience (6 components):\n• Workload\n• Difficulty\n• Engagement\n• Organisation\n• Support Services\n• Overall Satisfaction\n\nThe Overall Rating you see is automatically calculated as an average of all 12 components. We believe these 12 aspects comprehensively capture everything important about a unit, from academic quality to student wellbeing.",
			},
			{
				q: 'Why 12 rating components?',
				a: "We designed our 12-component system to be thorough yet balanced. Six components focus on academic quality (teaching, content, assessment, etc.), while six focus on student experience (workload, difficulty, support, etc.). This ensures reviews capture both educational value and student wellbeing, giving you a complete picture of what to expect.",
			},
			{
				q: 'What do the different ratings mean?',
				a: '⭐⭐⭐⭐⭐ (5.0) - Excellent\n⭐⭐⭐⭐ (4.0+) - Very Good\n⭐⭐⭐ (3.0+) - Good\n⭐⭐ (2.0+) - Fair\n⭐ (1.0+) - Poor\n\nThese ratings are based on the aggregate of all 12 component scores.',
			},
		],
	},
	{
		category: 'Content & Moderation',
		questions: [
			{
				q: 'Are reviews moderated?',
				a: "Yes, all reviews go through a moderation process to ensure they comply with our Community Guidelines. We check for inappropriate content, spam, and ensure reviews are constructive and helpful.",
			},
			{
				q: 'What happens if I see an inappropriate review?',
				a: "If you see a review that violates our Community Guidelines, please report it through our Contact page with details about the specific review and issue.",
			},
			{
				q: 'Can I report fake or misleading reviews?',
				a: "Yes, if you believe a review is fake, misleading, or violates our guidelines, please contact us with specific details and we'll investigate.",
			},
		],
	},
	{
		category: 'Technical Questions',
		questions: [
			{
				q: 'Do you use cookies?',
				a: "Yes, we use cookies for analytics purposes (Google Analytics) to improve our service. You can accept or decline cookies through the cookie consent banner that appears on your first visit. If you decline, no analytics cookies will be stored or used.",
			},
			{
				q: 'Is my data secure?',
				a: "Yes, we take data security seriously. All data is stored securely using Supabase, and we follow industry best practices. Read our Privacy Policy for more details.",
			},
			{
				q: "Why isn't my university listed?",
				a: "We're actively expanding! If your university isn't listed yet, please contact us and let us know you're interested. We prioritize based on student demand.",
			},
		],
	},
	{
		category: 'Getting Involved',
		questions: [
			{
				q: 'Can I help contribute to RateMyUnits?',
				a: "Absolutely! We're always looking for passionate students to join our team. Check out our Work With Us page to learn about opportunities in marketing, content creation, design, and development.",
			},
			{
				q: 'How can I request a new feature?',
				a: "We love hearing from our community! Contact us through our Contact page with your feature suggestions, and we'll consider them for future updates.",
			},
			{
				q: 'Can I partner with RateMyUnits?',
				a: "We're open to partnerships that benefit students! Please reach out through our Contact page with partnership proposals.",
			},
		],
	},
];

export default function FAQPage() {
	const { theme } = useTheme();
	const [openIndex, setOpenIndex] = useState<string | null>(null);

	const toggleQuestion = (categoryIndex: number, questionIndex: number) => {
		const key = `${categoryIndex}-${questionIndex}`;
		setOpenIndex(openIndex === key ? null : key);
	};

	return (
		<div className={`min-h-screen ${theme === 'dark' ? 'bg-slate-950' : 'bg-gray-50'}`}>

			<main data-format="help" className="relative pt-16 md:pt-32 pb-6 md:pb-20 px-2 md:px-6">
				<div className="max-w-4xl mx-auto">
					{/* Hero Section */}
					<motion.div
						className="guide-head legacy-head"
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.6 }}
					>
						<h1
							className={`text-lg md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-1.5 md:mb-6 ${
								theme === 'dark' ? 'text-white' : 'text-gray-900'
							}`}
						>
							Frequently Asked Questions
						</h1>
						<p
							className={`text-sm md:text-base lg:text-xl px-2 ${
								theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
							}`}
						>
							Everything you need to know about RateMyUnits
						</p>
					</motion.div>

					{/* FAQ Sections */}
					{faqs.map((section, categoryIndex) => (
						<motion.div
							key={categoryIndex}
							className="mb-3 md:mb-12"
							initial={{ opacity: 0, y: 20 }}
							animate={{ opacity: 1, y: 0 }}
							transition={{ duration: 0.5, delay: categoryIndex * 0.1 }}
						>
							<h2
								className={`text-xs md:text-lg lg:text-xl xl:text-2xl font-bold mb-2 md:mb-6 ${
									theme === 'dark' ? 'text-blue-400' : 'text-blue-600'
								}`}
							>
								{section.category}
							</h2>

							<div className="space-y-1.5 md:space-y-4">
								{section.questions.map((item, questionIndex) => {
									const key = `${categoryIndex}-${questionIndex}`;
									const isOpen = openIndex === key;

									return (
										<div
											key={questionIndex}
											className={`rounded-lg md:rounded-xl border overflow-hidden transition-all ${
												theme === 'dark'
													? 'bg-slate-900/50 border-slate-800'
													: 'bg-white border-gray-200'
											}`}
										>
											<button
												onClick={() => toggleQuestion(categoryIndex, questionIndex)}
												aria-expanded={isOpen}
												className={`w-full p-2.5 md:p-6 text-left flex items-center justify-between hover:bg-opacity-80 transition-colors cursor-pointer ${
													theme === 'dark' ? 'hover:bg-slate-800/50' : 'hover:bg-gray-50'
												}`}
											>
												<h3
													className={`text-sm md:text-base lg:text-lg font-semibold pr-1.5 md:pr-4 ${
														theme === 'dark' ? 'text-white' : 'text-gray-900'
													}`}
												>
													{item.q}
												</h3>
												<svg
													className={`w-4 h-4 md:w-6 md:h-6 shrink-0 transition-transform ${
														isOpen ? 'rotate-180' : ''
													} ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
													fill="none"
													stroke="currentColor"
													viewBox="0 0 24 24"
												>
													<path
														strokeLinecap="round"
														strokeLinejoin="round"
														strokeWidth={2}
														d="M19 9l-7 7-7-7"
													/>
												</svg>
											</button>

											{isOpen && (
												<div
													className={`px-2.5 md:px-6 pb-2.5 md:pb-6 text-sm md:text-sm ${
														theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
													}`}
												>
													<div className="whitespace-pre-line leading-tight md:leading-relaxed">
														{item.a}
													</div>
												</div>
											)}
										</div>
									);
								})}
							</div>
						</motion.div>
					))}

					{/* Contact Section */}
					<motion.div
						className={`mt-16 p-8 rounded-2xl text-center ${
							theme === 'dark'
								? 'bg-gradient-to-br from-blue-900/30 to-purple-900/30 border border-blue-700/30'
								: 'bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200'
						}`}
						initial={{ opacity: 0, y: 20 }}
						animate={{ opacity: 1, y: 0 }}
						transition={{ duration: 0.5, delay: 0.6 }}
					>
						<h2
							className={`text-2xl font-bold mb-4 ${
								theme === 'dark' ? 'text-white' : 'text-gray-900'
							}`}
						>
							Still have questions?
						</h2>
						<p
							className={`mb-6 ${
								theme === 'dark' ? 'text-gray-300' : 'text-gray-600'
							}`}
						>
							Can't find the answer you're looking for? Please get in touch with our team.
						</p>
						<a
							href="/contact"
							className={`inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 cursor-pointer ${
								theme === 'dark'
									? 'bg-blue-600 hover:bg-blue-500 text-white'
									: 'bg-blue-600 hover:bg-blue-700 text-white'
							}`}
						>
							Contact Us
							<svg
								className="w-5 h-5"
								fill="none"
								stroke="currentColor"
								viewBox="0 0 24 24"
							>
								<path
									strokeLinecap="round"
									strokeLinejoin="round"
									strokeWidth={2}
									d="M17 8l4 4m0 0l-4 4m4-4H3"
								/>
							</svg>
						</a>
					</motion.div>
					<AdUnit slot={AD_SLOTS.displayHorizontal} className="mt-10" />
				</div>
			</main>

		</div>
	);
}
