import api from "./api";

export const generateCertificates = async (file, template = "classic") => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("template", template);

  const { data } = await api.post("/certificates/generate", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
  });

  return data;
};

export const fetchCertificates = async (searchOrParams = "") => {
  const params =
    typeof searchOrParams === "string"
      ? { search: searchOrParams }
      : {
          search: searchOrParams?.search || "",
          event: searchOrParams?.event || "",
        };

  const { data } = await api.get("/certificates", {
    params,
  });
  return data;
};

export const verifyCertificate = async (certificateId) => {
  const { data } = await api.get(`/certificates/${certificateId}`);
  return data;
};

export const sendCertificateEmail = async (payload) => {
  const { data } = await api.post("/certificates/send-email", payload);
  return data;
};
