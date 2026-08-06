// 404 / NotFound — friendly fallback page for unknown routes.

import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Home, ArrowLeft, Search } from 'lucide-react'
import Button from './Button'

const NotFound = () => {
  const navigate = useNavigate()

  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center px-4 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.4 }}
        className="mb-6 inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-brand-100 text-brand-600 dark:bg-brand-900/40 dark:text-brand-300"
      >
        <Search className="h-12 w-12" />
      </motion.div>
      <motion.h1
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.4 }}
        className="text-4xl font-bold sm:text-5xl"
      >
        Page not found
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.4 }}
        className="mt-3 max-w-md text-slate-500 dark:text-slate-400"
      >
        The page you're looking for doesn't exist or has been moved. Let's get you
        back on track.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3, duration: 0.4 }}
        className="mt-8 flex flex-wrap items-center justify-center gap-3"
      >
        <Button leftIcon={<ArrowLeft className="h-4 w-4" />} onClick={() => navigate(-1)}>
          Go back
        </Button>
        <Button
          variant="secondary"
          as={Link}
          to="/"
          leftIcon={<Home className="h-4 w-4" />}
        >
          Go home
        </Button>
      </motion.div>
    </div>
  )
}

export default NotFound
