echo "Waiting for MySQL to be ready..."

echo "Waiting fo DB root user to be created..."
npm run create-root

echo "Starting backend..."
npm start