'use server';

import { logger } from '@neup/logica/logger';

type ErrorLog = {
    message: string;
    stack?: string;
    context?: string;
};

// Send application errors to the configured external Logica logger.
export async function logError(error: ErrorLog) {
    try {
        await logger().data({
            message: error.message,
            stack: error.stack,
            context: error.context || 'unknown',
        }).error();
    } catch {
        // Keep reporting failures from interrupting the original operation.
    }
}
