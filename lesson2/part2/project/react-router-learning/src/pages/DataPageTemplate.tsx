import { useNavigation } from 'react-router';
import PageTemplate from './PageTemplate';

const DataPageTemplate = () => {
  const navigation = useNavigation();

  const isLoading = navigation.state === 'loading';

  return (
    <PageTemplate
      pendingUI={isLoading ? <p role='status'>Loading page...</p> : null}
    />
  );
};

export default DataPageTemplate;
