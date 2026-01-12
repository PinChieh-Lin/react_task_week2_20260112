import React, { useState } from 'react'
import axios from "axios";

// App.jsx
import "./assets/style.css";

//檢查環境變數是否有正確載入
// console.log('import.meta.env', import.meta.env);
// API 設定
const API_BASE = import.meta.env.VITE_API_BASE;
const API_PATH = import.meta.env.VITE_API_PATH;

function App() {
  const [formData, setFormData] = useState({
    username: "p55482301@yahoo.com.tw",
    password: "dingdong",
  });
  const [isAuth, setIsAuth] = useState(false);
  const [products, setProducts] = useState([]);
  // const [productDetail, setProductDetail] = useState();
    const [productDetail, setProductDetail] = React.useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    // console.log(name, value); //檢查輸入的欄位名稱與值
    setFormData((preData) => ({
      ...preData,
      [name]: value,
    }));
  }
  const gatProducts = async () => {
    try {

      const response = await axios.get(`${API_BASE}/api/${API_PATH}/products`);
      // console.log(response.data.products);
      setProducts(response.data.products);
    } catch (err) {
      console.log(err.response);
    }
  }

  const onSubmit = async (e) => {
    try {
      e.preventDefault();
      const response = await axios.post(`${API_BASE}/admin/signin`, formData);
      // console.log(response.data);
      const { token, expired } = response.data;
      // 設定 Cookie
      document.cookie = `hexToken=${token};expires=${new Date(expired)};`;
      // 修改實體建立時所指派的預設配置
      axios.defaults.headers.common['Authorization'] = token;
      gatProducts();

      setIsAuth(true);
    } catch (err) {
      setIsAuth(false);
      console.log(err.response);
      //印出錯誤訊息
      // alert(err.response?.data?.message);
    }
  }

  const checkLogin = async () => {
    try {
      // 讀取 Cookie
      const token = document.cookie
        .split("; ")
        .find((row) => row.startsWith("hexToken="))
        ?.split("=")[1];
      axios.defaults.headers.common['Authorization'] = token;
      const response = await axios.post(`${API_BASE}/api/user/check`);
      console.log(response.data);
    } catch (err) {
      console.log(err.response);
      alert("目前為未登入狀態");
    }
  }

  return (
    <>
      {/* !isAuth 代表未登入 */}
      {!isAuth ? (<div className="container login">
        <h1>請先登入</h1>
        <form className="form-floating" onSubmit={(e) => onSubmit(e)}>
          <div className="form-floating mb-3">
            <input type="email" className="form-control" name="username" placeholder="name@example.com"
              value={formData.username}
              onChange={(e) => handleInputChange(e)} />
            <label htmlFor="username">Email address</label>
          </div>
          <div className="form-floating">
            <input type="password" className="form-control" name="password" placeholder="Password"
              value={formData.password}
              onChange={(e) => handleInputChange(e)} />
            <label htmlFor="password">Password</label>
          </div>
          <button type="submit" className="btn btn-primary w-100 mt-2">登入</button>
        </form>
      </div>) : (<div className="container">
        {/* 功能按鈕 */}

        <div className="row mt-5">
          
          <div className="col-md-6">
            <button
              className="btn btn-danger mb-5"
              type="button"
              onClick={() => checkLogin()}
            >
              確認是否登入
            </button>
            <h2>產品列表</h2>
            <table className="table">
              <thead className="table-dark">
                <tr>
                  <th>產品名稱</th>
                  <th>原價</th>
                  <th>售價</th>
                  <th>是否啟用</th>
                  <th>查看細節</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>{product.title}</td>
                    <td>{product.origin_price}</td>
                    <td>{product.price}</td>
                    <td>{product.is_enabled ? "啟用" : "不啟用"}</td>
                    <td>
                      <button
                        className="btn btn-warning"
                        onClick={() => setProductDetail(product)}
                      >
                        查看細節
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="col-md-6">
            <h2>單一產品細節</h2>
            {productDetail ? (
              <div className="card bg-dark text-white">
                <img
                  src={productDetail.imageUrl}
                  className="card-img"
                  alt="產品大圖"
                />
                <div className="card-img-overlay">
                  <h5 className="card-title bg-dark bg-opacity-75 p-2 rounded mb-2">
                    商品描述：{productDetail.title}
                  </h5>
                  <p className="card-text">商品內容：{productDetail.content}</p>
                  <p className="card-text text-warning">
                    <del>原價：{productDetail.origin_price}</del> 特價：{productDetail.price}
                  </p>
                </div>

                <h5 className="mt-3">其他圖片：</h5>
                <div className="row g-2">
                  {productDetail.imagesUrl?.map((url, index) => (
                    <div key={index} className="col-6">
                      <img
                        src={url}
                        className="img-fluid rounded shadow-sm w-100"
                        style={{ height: "120px", objectFit: "cover" }}
                        alt="產品其他圖片"
                      />
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="text-secondary">請選擇一個商品查看</p>
            )}
          </div>
        </div>
      </div>
        // </div>
      )
      }
    </>

  );
}

export default App
