import { motion } from 'framer-motion';

export const Card = ({ children, className = '', hover = false, onClick }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={hover ? { y: -5, boxShadow: "0 10px 30px -10px rgba(0,0,0,0.15)" } : {}}
            transition={{ duration: 0.3 }}
            className={`
        bg-white dark:bg-dark-card 
        rounded-apple 
        shadow-apple dark:shadow-apple-dark 
        p-6
        ${hover || onClick ? 'cursor-pointer' : ''}
        ${className}
      `}
            onClick={onClick}
        >
            {children}
        </motion.div>
    );
};
