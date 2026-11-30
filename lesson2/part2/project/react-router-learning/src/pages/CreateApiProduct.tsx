import { Form, useActionData } from 'react-router';
import { createProductAction } from '../actions/createProductAction';

const CreateApiProduct = () => {
  const data = useActionData<typeof createProductAction>();
  return (
    <>
      <Form method='post'>
        <div>
          <label htmlFor='title'>Title</label>
          <input id='title' name='title' type='text' />
        </div>

        <div>
          <label htmlFor='price'>Price</label>
          <input id='price' name='price' type='number' />
        </div>

        <div>
          <label htmlFor='description'>Description</label>
          <textarea id='description' name='description' />
        </div>

        <button type='submit'>Create product</button>
      </Form>
      {data && (
        <>
          <p>Submitted title: {String(data.title)}</p>
          <p>Submitted price: {String(data.price)}</p>
          <p>Submitted description: {String(data.description)}</p>
        </>
      )}
    </>
  );
};

export default CreateApiProduct;
