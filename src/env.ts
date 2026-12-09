import { defineEnvVars } from '@sveltejs/kit/env'
import { z } from 'zod'

const optionalString = z.string().optional()

export const variables = defineEnvVars({
	SMTP_HOST: { schema: optionalString },
	SMTP_PORT: { schema: optionalString },
	SMTP_USER: { schema: optionalString },
	SMTP_PASS: { schema: optionalString },
	SMTP_FROM: { schema: optionalString },
	SMTP_TO: { schema: optionalString },
	SMTP_TO_GENERAL: { schema: optionalString },
	SMTP_TO_ADMISSIONS: { schema: optionalString },
	EMAILOCTOPUS_API_URL: { schema: optionalString },
	EMAILOCTOPUS_API_KEY: { schema: optionalString },
	EMAILOCTOPUS_LIST_ID: { schema: optionalString },
	EMAILOCTOPUS_STATUS: { schema: optionalString }
})
