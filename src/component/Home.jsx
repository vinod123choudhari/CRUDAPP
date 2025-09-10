import React, { useState, useEffect } from "react";
import { BookBaseUrl } from "../axiosinstance";
import { MdAutoDelete } from "react-icons/md";
import { CiEdit } from "react-icons/ci";

const Home = () => {
  const [bookform, setBookform] = useState({
    BookName: "",
    BookTitle: "",
    Author: "",
    SellingPrice: "",
    PublishDate: "",
  });

  const [booklist, setbooklist] = useState([]);
  const [editId, setEditId] = useState(null);

  // ✅ Get all book list
  const getAllbookList = async () => {
    try {
      const { data } = await BookBaseUrl.get("/booklists");
      setbooklist(data.BookList || []);
    } catch (error) {
      console.error("Error fetching book list:", error);
      setbooklist([]);
    }
  };

  useEffect(() => {
    getAllbookList();
  }, []);

  // ✅ Form Change
  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setBookform((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ✅ Submit / Update
  const handleSubmit = async (e) => {
    e.preventDefault(); // 🚨 stop page refresh

    if (!bookform.BookName || !bookform.BookTitle || !bookform.Author || !bookform.SellingPrice || !bookform.PublishDate) {
      alert("All fields are required");
      return;
    }

    try {
      if (editId) {
        // 🔹 Update book
        const { data } = await BookBaseUrl.put(`/updatebook/${editId}`, bookform);
        if (data?.Success) {
          alert("Book Updated Successfully");
          setEditId(null);
        }
      } else {
        // 🔹 Add new book
        const { data } = await BookBaseUrl.post("/addbook", bookform);
        if (data?.Success) {
          alert("Book Added Successfully");
        }
      }

      // Reset form
      setBookform({
        BookName: "",
        BookTitle: "",
        Author: "",
        SellingPrice: "",
        PublishDate: "",
      });

      // Refresh list
      getAllbookList();
    } catch (error) {
      console.error("Error in submit:", error);
    }
  };

  // ✅ Delete Book
  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this book?")) return;

    try {
      const { data } = await BookBaseUrl.delete(`/deletebook/${id}`);
      if (data?.Success) {
        alert(data?.Message);
        getAllbookList(); // refresh list
      } else {
        alert("Delete failed!");
      }
    } catch (error) {
      console.error("Error deleting book:", error);
      alert("Server error while deleting");
    }
  };

  // ✅ Edit Book
  const handleEdit = (book) => {
    console.log("It works")
    setBookform({
      BookName: book.BookName,
      BookTitle: book.BookTitle,
      Author: book.Author,
      SellingPrice: book.SellingPrice,
      PublishDate: book.PublishDate?.split("T")[0] || "",
    });
    setEditId(book._id);
  };

  return (
    <div className="w-full bg-gray-50 px-5 py-6">
      {/* ✅ Form */}
      <form
        onSubmit={handleSubmit} // 🚨 सही जगह submit handler
        className="w-full flex justify-around items-center gap-6"
      >
        {/* Inputs */}
        {["BookName", "BookTitle", "Author", "SellingPrice", "PublishDate"].map(
          (field, i) => (
            <div className="flex flex-col" key={i}>
              <label className="text-gray-700 font-medium mb-1">{field}</label>
              <input
                type={
                  field === "SellingPrice"
                    ? "number"
                    : field === "PublishDate"
                    ? "date"
                    : "text"
                }
                placeholder={field}
                className="w-40 px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-400"
                name={field}
                value={bookform[field]}
                onChange={handleFormChange}
              />
            </div>
          )
        )}

        {/* Submit Button */}
        <button
          type="submit" // ✅ सिर्फ submit, कोई onClick नहीं
          className="cursor-pointer self-end h-12 px-8 bg-blue-600 text-white font-semibold rounded-lg shadow-md hover:bg-blue-700 transition z-10"
        >
          {editId ? "Update" : "Submit"}
        </button>
      </form>

      {/* ✅ Table */}
      <div className="w-full mt-10">
        <div className="w-full">
          <table className="w-full">
            <thead>
              <tr>
                <th>Book Name</th>
                <th>Book Title</th>
                <th>Author</th>
                <th>Selling Price</th>
                <th>Publish Date</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody className="bg-white divide-y divide-gray-200 cursor-pointer">
              {Array.isArray(booklist) && booklist.length > 0 ? (
                booklist.map((book, index) => (
                  <tr key={index}>
                    <td>{book.BookName}</td>
                    <td>{book.BookTitle}</td>
                    <td>{book.Author}</td>
                    <td>{book.SellingPrice}</td>
                    <td>{book.PublishDate?.split("T")[0]}</td>
                    {console.log(book.PublishDate)}
                    <td className="flex gap-4">
                      {/* Edit Icon */}
                      <button
                        onClick={() => handleEdit(book)}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        <CiEdit size={22} />
                      </button>

                      {/* Delete Icon */}
                      <button
                        onClick={() => handleDelete(book._id)}
                        className="text-red-600 hover:text-red-800"
                      >
                        <MdAutoDelete size={22} />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan="6"
                    className="text-center py-4 text-gray-500 font-medium"
                  >
                    No Books Available
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Home;
