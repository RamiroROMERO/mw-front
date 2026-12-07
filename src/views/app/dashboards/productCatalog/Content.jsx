import { useEffect, useState } from 'react'
import { Alert, Button, Card, CardBody, Row } from 'reactstrap';
import { CardProduct } from '@Components/cards';
import { Colxx } from '@Components/common/CustomBootstrap';
import { request } from '@Helpers/core';
import { IntlMessagesFn, validFloat } from '@Helpers/Utils';
import Modal from "@Components/modal";
import { InputField } from '@Components/inputFields';
import PaginationBackend from '@Components/reactTable/PaginationBackend';
import { useContent } from './useContent';
import { useIntl } from 'react-intl';


const Content = ({ setLoading }) => {
  const intl = useIntl();

  const { propsToModalDetail, currentPage, setCurrentPage, totalPages, searchText, setSearchText, fnBtnSearch, productList, fnViewDetail, fnViewPrices } = useContent({ setLoading });

  return (
    <>
      <Row>
        <Colxx xxs={12}>
          <Card className='mb-3'>
            <CardBody>
              <Row>
                <Colxx xxs={12} sm={8} md={6}>
                  <InputField
                    label='button.search'
                    name="searchText"
                    value={searchText}
                    onChange={({ target }) => setSearchText(target.value)}
                  />
                </Colxx>
                <Colxx xxs={12} sm={4} md={4}>
                  <Button color='info' onClick={() => fnBtnSearch()} ><i className='bi bi-search' /> {IntlMessagesFn("button.search")} </Button>
                </Colxx>
              </Row>
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Row>
        {productList.length <= 0 && <Colxx xxs={12}>
          <Alert color="warning">
            {intl.formatMessage({ id: "msg.dasboardProduct.notProducts" })}
          </Alert>
        </Colxx>}
        {productList.map(prod => {
          return (
            <Colxx xxs={12} sm={6} lg={4} xl={3}>
              <CardProduct
                id={prod.id}
                productName={prod.name.toProperCase()}
                trademark={prod.trademarkData?.name.toProperCase() || ''}
                imageName={prod.namePicture}
                totalStock={prod.totalStock}
                fnViewDetail={fnViewDetail}
                fnViewPrices={fnViewPrices}
              />
            </Colxx>
          )
        })}
      </Row>
      <Row>
        <Colxx xxs={12}>
          <Card>
            <CardBody>
              <PaginationBackend currentPage={currentPage} totalPages={totalPages} setCurrentPage={setCurrentPage} />
            </CardBody>
          </Card>
        </Colxx>
      </Row>
      <Modal {...propsToModalDetail} />
    </>
  )
}


export default Content;