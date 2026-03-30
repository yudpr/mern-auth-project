import { useEffect } from "react"
import { Check, X } from "lucide-react"

interface PasswordStrengthMeterType {
  password: string,
	setPasswordStrengthScore?: React.Dispatch<React.SetStateAction<number>>
}

interface CriteriaType {
  label: string,
  test: (pass: PasswordStrengthMeterType["password"]) => boolean
}

interface StrengthConfigType {
  text: string,
  color: string
}

const PASSWORD_CRITERIA = [
  { label: "At least 6 characters", test: (pass) => pass.length >= 6 },
  { label: "Contains uppercase letter",test: (pass) => /[A-Z]/.test(pass) },
  { label: "Contains lowercase letter",test: (pass) => /[a-z]/.test(pass) },
  { label: "Contains a number",test: (pass) => /\d/.test(pass) },
  { label: "Contains special character",test: (pass) => /[^a-zA-Z0-9]/.test(pass) } 
] as const satisfies CriteriaType[]


// Calculate password strength score
const getPasswordStrength = (password: PasswordStrengthMeterType["password"]) => {
	return PASSWORD_CRITERIA.filter(criteria => criteria.test(password)).length;
};

// Get strength config based on score
const getStrengthConfig = (score: ReturnType<typeof getPasswordStrength>): StrengthConfigType => {
  switch (score) {
    case 0:
      return { text: "Very Weak", color: "bg-red-500" }
    case 1:
      return { text: "Weak", color: "bg-red-400" }
    case 2:
      return { text: "Fair", color: "bg-yellow-500" }
    case 3:
      return { text: "Good", color: "bg-yellow-400" }
    default:
      return { text: "Strong", color: "bg-green-500" }
  }
};

const PasswordCriteria = ({ password }: PasswordStrengthMeterType) => {
	return (
		<div className='mt-2 space-y-1'>
			{ PASSWORD_CRITERIA.map(({ label, test }) => {
				const isMet = test(password);
				return (
					<div key={label} className='flex items-center text-xs'>
						{isMet ? (
							<Check className='size-4 text-green-500 mr-2' />
						) : (
							<X className='size-4 text-gray-500 mr-2' />
						)}
						<span className={isMet ? "text-green-500" : "text-gray-400"}>
							{label}
						</span>
					</div>
				)
			}) }
		</div>
	)
}

const PasswordStrengthMeter = ({ password, setPasswordStrengthScore }: PasswordStrengthMeterType ) => {
	const strengthScore = getPasswordStrength(password);
	const { text: strengthText, color: strengthColor } = getStrengthConfig(strengthScore)

	useEffect(() => {
		setPasswordStrengthScore?.(strengthScore)
	}, [strengthScore])

	return (
		<div className='mt-2'>
			<div className='flex justify-between items-center mb-1'>
				<span className='text-xs text-gray-400'>Password strength</span>
				<span className='text-xs text-gray-400'>{strengthText}</span>
			</div>

			<div className='flex space-x-1'>
				{Array.from({ length: 4 }, (_, index) => (
					<div
						key={index}
						className={`h-1 w-1/4 rounded-full transition-colors duration-300 
							${index < strengthScore ? strengthColor : "bg-gray-600"}
						`}
					/>
				))}
			</div>
			
			<PasswordCriteria password={password} />
		</div>
	);
};

export default PasswordStrengthMeter