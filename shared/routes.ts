import { z } from 'zod';
import { 
  insertWeekSchema, 
  insertMeetingSchema, 
  insertQaItemSchema, 
  insertTaskSchema,
  weeks,
  meetings,
  qaItems,
  tasks
} from './schema';

export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

export const api = {
  weeks: {
    list: {
      method: 'GET' as const,
      path: '/api/weeks' as const,
      responses: {
        200: z.array(z.custom<typeof weeks.$inferSelect & { meetings: (typeof meetings.$inferSelect & { tasks: typeof tasks.$inferSelect[] })[] }>()),
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/weeks' as const,
      input: insertWeekSchema,
      responses: {
        201: z.custom<typeof weeks.$inferSelect>(),
        409: z.object({ message: z.string() }), // Duplicate week number
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/weeks/:id' as const,
      input: insertWeekSchema.partial(),
      responses: {
        200: z.custom<typeof weeks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/weeks/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      }
    }
  },
  meetings: {
    get: {
      method: 'GET' as const,
      path: '/api/meetings/:id' as const,
      responses: {
        200: z.custom<typeof meetings.$inferSelect & { qaItems: typeof qaItems.$inferSelect[], tasks: typeof tasks.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/meetings' as const,
      input: insertMeetingSchema,
      responses: {
        201: z.custom<typeof meetings.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/meetings/:id' as const,
      input: insertMeetingSchema.partial(),
      responses: {
        200: z.custom<typeof meetings.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/meetings/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    }
  },
  // Sub-resources for meetings
  qaItems: {
    create: {
      method: 'POST' as const,
      path: '/api/qa-items' as const,
      input: insertQaItemSchema,
      responses: {
        201: z.custom<typeof qaItems.$inferSelect>(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/qa-items/:id' as const,
      input: insertQaItemSchema.partial(),
      responses: {
        200: z.custom<typeof qaItems.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/qa-items/:id' as const,
      responses: {
        204: z.void(),
      },
    },
  },
  tasks: {
    create: {
      method: 'POST' as const,
      path: '/api/tasks' as const,
      input: insertTaskSchema,
      responses: {
        201: z.custom<typeof tasks.$inferSelect>(),
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/tasks/:id' as const,
      input: insertTaskSchema.partial(),
      responses: {
        200: z.custom<typeof tasks.$inferSelect>(),
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/tasks/:id' as const,
      responses: {
        204: z.void(),
      },
    },
  },
  search: {
    method: 'GET' as const,
    path: '/api/search' as const,
    input: z.object({ q: z.string() }),
    responses: {
      200: z.array(z.object({
        id: z.number(),
        type: z.string(), // 'meeting' | 'qa' | 'task'
        text: z.string(),
        weekId: z.number(),
        meetingId: z.number().optional(),
      })),
    }
  }
};

export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}
