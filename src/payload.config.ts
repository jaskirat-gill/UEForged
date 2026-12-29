import { mongooseAdapter } from '@payloadcms/db-mongodb'
import { resendAdapter } from '@payloadcms/email-resend'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'
import 'dotenv/config'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Finishes } from './collections/Finishes'
import { Series } from './collections/Series'
import { Wheels } from './collections/Wheels'
import { Builds } from './collections/Builds'
import { Testimonials } from './collections/Testimonials'
import { Inquiries } from './collections/Inquiries'
import { Orders } from './collections/Orders'
import { Dealers } from './collections/Dealers'
import { DealerInvites } from './collections/DealerInvites'
import { Affiliates } from './collections/Affiliates'
import { OrderMedia } from './collections/OrderMedia'
import { SiteSettings } from './globals/SiteSettings'
import { WheelPricing } from './globals/WheelPricing'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

export default buildConfig({
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    components: {
      afterNavLinks: ['/components/admin/PriceChartNavLink#PriceChartNavLink'],
      views: {
        priceChart: {
          Component: '/components/admin/PriceChartView#PriceChartView',
          path: '/price-chart',
          meta: { title: 'Price Chart' },
        },
      },
    },
  },
  serverURL: process.env.PAYLOAD_PUBLIC_SERVER_URL || undefined,
  collections: [Users, Media, Finishes, Series, Wheels, Builds, Testimonials, Inquiries, Orders, Dealers, DealerInvites, Affiliates, OrderMedia],
  globals: [SiteSettings, WheelPricing],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: mongooseAdapter({
    url: process.env.DATABASE_URL || '',
  }),
  email: resendAdapter({
    defaultFromAddress: process.env.EMAIL_FROM_ADDRESS || 'onboarding@resend.dev',
    defaultFromName: process.env.EMAIL_FROM_NAME || 'UEForged',
    apiKey: process.env.RESEND_API_KEY || '',
  }),
  sharp,
})
