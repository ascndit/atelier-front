import { AppRouter } from './startup/AppRouter';
import { QueryProvider } from './startup/QueryProvider';

export function App() {
    return (
        <QueryProvider>
            <AppRouter />
        </QueryProvider>
    );
}

export default App;