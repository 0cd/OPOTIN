import {
  IoGlobe as Globe,
  IoArrowForward as ArrowRight,
  IoSearch as Search,
  IoPersonOutline as User,
  IoOpenOutline as ExternalLink,
} from "react-icons/io5";

const cards = [
  { title: "For new students", image: "/images/new-students.jpg" },
  {
    title: "Good to know at different stages of studies",
    image: "/images/good-to-know.jpg",
  },
  { title: "At the university", image: "/images/at-university.jpg" },
  {
    title: "Study right and annual enrolment",
    image: "/images/study-right.jpg",
  },
  {
    title: "Curriculum and study opportunities",
    image: "/images/curriculum.jpg",
  },
  {
    title: "Planning studies and study guidance",
    image: "/images/planning.jpg",
  },
  { title: "Studying", image: "/images/studying.jpg" },
  {
    title: "Support for studying and well-being",
    image: "/images/support.jpg",
  },
  { title: "Internship and work life", image: "/images/internship.jpg" },
  {
    title: "Internationalisation during studies",
    image: "/images/international.jpg",
  },
  { title: "Graduation", image: "/images/graduation.jpg" },
  { title: "Incoming exchange students", image: "/images/exchange.jpg" },
];

const footerLinks = [
  { title: "TAMK Student's Guide", href: "#" },
  { title: "Tampere University Student's guide", href: "#" },
  { title: "Data protection", href: "#" },
  { title: "Accessibility evaluation report", href: "#" },
  {
    title:
      "Accessibility statement of Tampere University's Curriculum and teaching schedule pages",
    href: "#",
  },
  { title: "Cookie settings", href: "#" },
];

const TAMKLogo = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="0 0 460 80"
    aria-hidden="true"
    height="40"
    width="220"
    fill="white"
    style={{ minWidth: 160, maxWidth: 220 }}
  >
    <path d="M78.143 61.712v13.88h-2.742v-13.88H70v-2.364h13.544v2.364zm10.985 8.386q-1.358.075-2.7.292c-1.688.278-2.307.779-2.307 1.822s.731 1.71 2.081 1.71a3 3 0 0 0 2.11-.764 3.04 3.04 0 0 0 .816-2.49zm2.531-1.891v4.325c-.023 1.028.08 2.056.31 3.06H89.62a6.8 6.8 0 0 1-.169-1.614 4.5 4.5 0 0 1-3.994 1.85 3.58 3.58 0 0 1-2.763-.848 3.49 3.49 0 0 1-1.203-2.601c0-1.892 1.139-3.115 4.5-3.644.943-.167 2.335-.292 3.165-.348v-.445a2.07 2.07 0 0 0-.548-1.76 2.12 2.12 0 0 0-1.745-.646 2.08 2.08 0 0 0-1.613.504 2.03 2.03 0 0 0-.693 1.527h-2.574c.113-2.184 1.73-3.922 4.88-3.922s4.825 1.516 4.825 4.562zm19.24.25v7.134h-2.63v-6.884c0-2.058-.815-2.879-2.123-2.879-1.547 0-2.475 1.294-2.475 3.519v6.244h-2.63V68.43c0-1.641-.732-2.6-2.096-2.6-1.575 0-2.476 1.32-2.476 3.56v6.202h-2.63V64.007h2.518v1.39a3.81 3.81 0 0 1 3.263-1.669 3.55 3.55 0 0 1 3.572 2.1 4.23 4.23 0 0 1 3.756-2.1c2.503 0 4.022 1.6 4.022 4.729h-.07zm4.67 1.335c0 2.517 1.14 4.06 2.813 4.06s2.911-1.585 2.911-4.06-1.139-4.06-2.911-4.06-2.813 1.529-2.813 4.06m8.439 0c0 3.7-1.885 6.077-4.866 6.077a3.98 3.98 0 0 1-3.446-1.78v5.73h-2.658V64.007h2.56v1.599a3.98 3.98 0 0 1 3.487-1.905c3.066 0 4.98 2.392 4.98 6.091zm3.657-1.182h5.935a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.134-.89c-1.603 0-2.813 1.03-2.981 3.032m5.724 3.49h2.7c-.6 2.42-2.89 4.048-5.4 3.839-3.573 0-5.626-2.531-5.626-6.272 0-3.435 2.081-6.008 5.626-6.008 2.485-.105 4.694 1.554 5.26 3.95a9.2 9.2 0 0 1 .323 2.781h-8.607c.084 2.628 1.406 3.7 3.066 3.7a2.53 2.53 0 0 0 2.658-1.99m11.181-8.149v2.309a4.2 4.2 0 0 0-.914-.084c-2.11 0-3.263 1.321-3.263 3.741v5.674h-2.63V64.007h2.447v1.71a3.69 3.69 0 0 1 3.334-1.877q.49.013.97.111zm2.855 4.659h5.936a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.134-.89c-1.603 0-2.813 1.03-2.982 3.032m5.725 3.49h2.7c-.6 2.42-2.89 4.048-5.4 3.839-3.573 0-5.627-2.531-5.627-6.272 0-3.435 2.082-6.008 5.626-6.008 2.486-.105 4.695 1.554 5.26 3.95.25.905.359 1.843.324 2.781h-8.608c.085 2.628 1.407 3.7 3.066 3.7a2.54 2.54 0 0 0 2.659-1.99m22.615-2.642c0 4.172-2.25 6.481-6.3 6.481-4.051 0-6.33-2.267-6.33-6.48V59.347h2.813V69.36c0 2.781 1.294 4.172 3.559 4.172 2.264 0 3.544-1.39 3.544-4.172V59.348h2.813zm12.687-.96v7.093h-2.63v-6.87c0-2.072-.9-2.893-2.377-2.893s-2.687 1.113-2.687 3.324v6.44h-2.63V64.006h2.49v1.502a4.23 4.23 0 0 1 3.502-1.78c2.658 0 4.22 1.599 4.22 4.77zm2.151 7.093V64.007h2.602V75.59zm0-13.754v-2.49h2.602v2.49zm7.497 13.754-4.079-11.584h2.743l1.533 4.714a105 105 0 0 1 1.49 5.076c.465-1.724.957-3.38 1.506-5.076l1.518-4.714h2.813l-4.092 11.584zm9.845-6.981h5.935a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.133-.89c-1.604 0-2.813 1.03-2.982 3.032m5.724 3.49h2.7c-.6 2.42-2.89 4.048-5.4 3.839-3.572 0-5.626-2.531-5.626-6.272 0-3.435 2.082-6.008 5.626-6.008 2.485-.105 4.694 1.554 5.26 3.95.25.905.359 1.843.324 2.781h-8.608c.084 2.628 1.407 3.7 3.066 3.7a2.53 2.53 0 0 0 2.658-1.99m11.182-8.149v2.309a4.3 4.3 0 0 0-.915-.084c-2.11 0-3.263 1.321-3.263 3.741v5.674h-2.63V64.007h2.448v1.71a3.69 3.69 0 0 1 3.333-1.877q.49.013.97.111zm10.014 3.658h-2.532c0-1.391-.83-2.059-2.236-2.059s-1.941.529-1.941 1.391.801 1.21 2.644 1.655c2.152.556 4.444 1.057 4.444 3.81 0 2.1-1.898 3.547-4.922 3.547s-5.05-1.39-5.078-4.172h2.673c0 1.39.886 2.211 2.447 2.211 1.406 0 2.124-.57 2.124-1.39 0-1.183-.915-1.391-2.954-1.92s-3.98-.96-3.98-3.56c0-2.045 1.842-3.463 4.585-3.463 2.982 0 4.74 1.39 4.754 3.95zm1.94 7.982V64.007h2.63V75.59zm0-13.754v-2.49h2.63v2.49zm10.563 11.654v2.03a6 6 0 0 1-1.406.21c-2.476 0-3.559-1.03-3.559-3.56v-6.19h-1.955v-1.974h1.955V61.1h2.63v2.907h2.293v1.974h-2.363v5.8c0 1.307.436 1.822 1.603 1.822.272.005.542-.033.802-.112m7.271 2.601C253.53 79.04 252.276 80 249.464 80a5 5 0 0 1-1.322-.167V77.65c.361.1.735.15 1.11.153 1.407 0 2.054-.529 2.603-2.114l-4.29-11.682h2.813l2.94 8.622 3.178-8.622h2.728zm12.42-6.3c0 2.517 1.153 4.089 3.023 4.089s3.024-1.572 3.024-4.089-1.167-4.075-3.024-4.075-3.024 1.572-3.024 4.075zm8.79 0c0 3.769-2.223 6.147-5.767 6.147s-5.794-2.378-5.794-6.147 2.236-6.133 5.794-6.133c3.559 0 5.767 2.434 5.767 6.133m4.753-6.731v.946h2.265v1.974h-2.265v9.61h-2.601v-9.61h-1.998v-1.974h1.998v-1.238a3.12 3.12 0 0 1 .849-2.696 3.2 3.2 0 0 1 2.695-.934q.711.009 1.406.153v1.92a2.6 2.6 0 0 0-.647-.098c-1.125 0-1.673.528-1.673 1.891zm17.033 4.422c-.746-2.17-1.407-4.283-2.124-6.453a164 164 0 0 1-2.096 6.453l-.436 1.28h5.148zm-5.542 3.658-1.519 4.395h-2.911l5.977-16.244h3.713l5.978 16.244h-2.912L298.9 71.14h-6.807zm14.655-1.349c0 2.517 1.14 4.06 2.813 4.06s2.912-1.585 2.912-4.06-1.14-4.06-2.912-4.06-2.813 1.529-2.813 4.06m8.44 0c0 3.7-1.9 6.077-4.867 6.077a3.97 3.97 0 0 1-3.446-1.78v5.73h-2.56V64.007h2.56v1.599a3.98 3.98 0 0 1 3.488-1.905c2.968 0 4.88 2.392 4.88 6.091h-.056zm4.162 0c0 2.517 1.14 4.06 2.813 4.06s2.912-1.585 2.912-4.06-1.14-4.06-2.912-4.06-2.813 1.529-2.813 4.06m8.439 0c0 3.7-1.899 6.077-4.866 6.077a3.97 3.97 0 0 1-3.446-1.78v5.73h-2.63V64.007h2.56v1.599a3.98 3.98 0 0 1 3.488-1.905c3.038 0 4.95 2.392 4.95 6.091zm1.688-10.444h2.63V75.59h-2.63zm4.838 16.243V64.007h2.63V75.59zm0-13.754v-2.49h2.63v2.49zm6.863 6.773h5.936a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.134-.89c-1.59 0-2.742 1.03-2.982 3.032m5.725 3.49h2.7c-.6 2.42-2.89 4.048-5.4 3.839-3.573 0-5.626-2.531-5.626-6.272 0-3.435 2.081-6.008 5.625-6.008 2.486-.105 4.695 1.554 5.26 3.95.25.905.36 1.843.324 2.781h-8.608c.085 2.628 1.407 3.7 3.067 3.7a2.51 2.51 0 0 0 2.658-1.99m6.47-2.308c0 2.475 1.139 4.06 2.91 4.06 1.773 0 2.814-1.543 2.814-4.06s-1.125-4.06-2.813-4.06-2.912 1.598-2.912 4.06zm5.625 5.8v-1.6a3.95 3.95 0 0 1-3.474 1.836c-2.981 0-4.894-2.378-4.894-6.078 0-3.699 1.899-6.091 4.866-6.091a3.92 3.92 0 0 1 3.446 1.808v-6.12h2.63v16.244zm21.533-11.252h-2.813a2.85 2.85 0 0 0-.89-2.345 2.92 2.92 0 0 0-2.415-.756c-1.772 0-2.883.848-2.883 2.17 0 1.32 1.125 1.933 3.77 2.572 3.08.765 5.625 1.558 5.625 4.98 0 3.017-2.447 4.978-6.132 4.978-3.98 0-6.4-1.989-6.4-5.702h2.813c-.115.96.228 1.917.928 2.59.7.674 1.678.986 2.645.845 2.053 0 3.263-.932 3.263-2.461 0-1.53-1.21-2.003-3.727-2.629-3.109-.765-5.626-1.516-5.626-4.923 0-2.782 2.292-4.659 5.78-4.659 3.98 0 6.034 1.85 6.034 5.34zm12.39 3.867h-2.742a2.45 2.45 0 0 0-.734-1.774 2.5 2.5 0 0 0-1.797-.716c-1.857 0-2.94 1.544-2.94 4.075s1.083 4.089 2.94 4.089c1.426-.075 2.525-1.273 2.461-2.684h2.813a4.93 4.93 0 0 1-1.634 3.461 5.04 5.04 0 0 1-3.64 1.281c-3.474 0-5.71-2.378-5.71-6.147s2.236-6.133 5.71-6.133c2.723-.175 5.079 1.856 5.274 4.548zm1.548 7.384V64.007h2.672V75.59zm0-13.754v-2.49h2.672v2.49zm6.892 6.773h5.935a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.134-.89c-1.603 0-2.813 1.03-2.981 3.032m5.724 3.49h2.714c-.6 2.42-2.89 4.048-5.4 3.839-3.587 0-5.626-2.531-5.626-6.272 0-3.435 2.081-6.008 5.626-6.008 2.485-.105 4.694 1.554 5.26 3.95a9.2 9.2 0 0 1 .323 2.781h-8.621c.084 2.628 1.406 3.7 3.066 3.7a2.54 2.54 0 0 0 2.63-1.99zm14.67-3.601v7.092h-2.63v-6.87c0-2.072-.9-2.893-2.378-2.893-1.477 0-2.686 1.113-2.686 3.324v6.44h-2.63V64.006h2.503v1.502a4.23 4.23 0 0 1 3.502-1.78c2.659 0 4.22 1.599 4.22 4.77h.098zm12.432-.292h-2.813a2.43 2.43 0 0 0-.73-1.778 2.5 2.5 0 0 0-1.801-.712c-1.843 0-2.926 1.544-2.926 4.075s1.083 4.089 2.926 4.089a2.62 2.62 0 0 0 1.826-.822 2.56 2.56 0 0 0 .691-1.862h2.813a4.94 4.94 0 0 1-1.643 3.462 5.06 5.06 0 0 1-3.645 1.28c-3.46 0-5.696-2.378-5.696-6.147s2.236-6.133 5.696-6.133c2.726-.175 5.086 1.854 5.288 4.548zm3.46.403h5.907a2.89 2.89 0 0 0-.82-2.142 2.96 2.96 0 0 0-2.133-.89c-1.59 0-2.813 1.03-2.982 3.032zm5.696 3.49h2.7c-.593 2.38-2.827 3.998-5.302 3.839-3.572 0-5.625-2.531-5.625-6.272 0-3.435 2.081-6.008 5.625-6.008 2.486-.105 4.695 1.554 5.26 3.95.25.905.36 1.843.324 2.781h-8.607c.084 2.628 1.406 3.7 3.066 3.7a2.54 2.54 0 0 0 2.587-1.99zm13.291-4.491h-2.531c0-1.391-.83-2.059-2.237-2.059-1.406 0-1.94.529-1.94 1.391s.801 1.21 2.644 1.655c2.152.556 4.43 1.057 4.43 3.81 0 2.1-1.885 3.547-4.909 3.547s-5.049-1.39-5.077-4.172h2.672c0 1.39.887 2.211 2.448 2.211 1.336 0 2.123-.57 2.123-1.39 0-1.183-.928-1.391-2.953-1.92s-4.009-.918-4.009-3.518c0-2.045 1.843-3.463 4.586-3.463 2.981 0 4.74 1.39 4.753 3.95zM78.138 38.426v14.147h-2.74V38.426H70V36h13.535v2.426zm10.977 8.542c-.787 0-1.911.17-2.699.298-1.686.284-2.305.795-2.305 1.873 0 1.079.731 1.745 2.08 1.745.78.03 1.54-.256 2.109-.794.636-.68.936-1.613.815-2.54zm2.558-1.873v4.427a13 13 0 0 0 .253 3.051h-2.319a8 8 0 0 1-.169-1.646 4.44 4.44 0 0 1-3.95 1.916 3.52 3.52 0 0 1-2.778-.838 3.6 3.6 0 0 1-1.227-2.653c0-1.93 1.139-3.193 4.498-3.732a33 33 0 0 1 3.162-.34v-.469a2.14 2.14 0 0 0-.55-1.78 2.1 2.1 0 0 0-1.727-.66 2.05 2.05 0 0 0-1.622.508 2.1 2.1 0 0 0-.697 1.564h-2.572c.112-2.242 1.729-4.016 4.891-4.016s4.807 1.518 4.807 4.668m19.2.199v7.279h-2.629v-7.095c0-2.1-.815-2.937-2.122-2.937-1.546 0-2.474 1.334-2.474 3.59v6.371h-2.628v-7.236c0-1.675-.731-2.654-2.094-2.654-1.575 0-2.474 1.42-2.474 3.633v6.328h-2.628v-11.82h2.515v1.42a3.77 3.77 0 0 1 3.247-1.703 3.54 3.54 0 0 1 3.584 2.142 4.21 4.21 0 0 1 3.753-2.142c2.502 0 4.02 1.631 4.02 4.824zm4.666 1.376c0 2.554 1.138 4.144 2.81 4.144s2.91-1.632 2.91-4.144c0-2.511-1.124-4.143-2.91-4.143-1.784 0-2.81 1.56-2.81 4.143m8.433 0c0 3.775-1.884 6.187-4.863 6.187a3.88 3.88 0 0 1-3.43-1.816v5.845h-2.67V40.753h2.558v1.632a3.93 3.93 0 0 1 3.472-1.93c3.078 0 4.99 2.44 4.99 6.215zm3.654-1.22h5.932c.034-.81-.262-1.6-.82-2.185a2.92 2.92 0 0 0-2.132-.908c-1.588 0-2.811 1.05-2.98 3.093m5.72 3.561h2.7c-.6 2.469-2.89 4.13-5.398 3.917-3.57 0-5.622-2.583-5.622-6.4 0-3.49 2.08-6.13 5.622-6.13 2.484-.106 4.692 1.586 5.257 4.03a9.6 9.6 0 0 1 .323 2.767h-8.602c.085 2.682 1.406 3.775 3.064 3.775a2.505 2.505 0 0 0 2.657-1.959zm11.189-8.3v2.341a5.4 5.4 0 0 0-.928-.085c-2.094 0-3.247 1.419-3.247 3.817v5.789h-2.628v-11.82h2.431V42.5a3.68 3.68 0 0 1 3.346-1.902q.49.006.97.114zm2.839 4.739h5.931c.035-.81-.261-1.6-.82-2.185a2.92 2.92 0 0 0-2.132-.908c-1.588 0-2.74 1.05-2.98 3.093zm5.72 3.561h2.699c-.6 2.469-2.889 4.13-5.397 3.917-3.57 0-5.622-2.583-5.622-6.4 0-3.49 2.08-6.13 5.622-6.13 2.483-.106 4.691 1.586 5.256 4.03a9.6 9.6 0 0 1 .324 2.767h-8.602c.084 2.682 1.405 3.775 3.064 3.775a2.505 2.505 0 0 0 2.656-1.959m22.601-2.695c0 4.256-2.235 6.612-6.297 6.612s-6.325-2.299-6.325-6.612V36h2.811v10.23c0 2.838 1.294 4.257 3.556 4.257s3.556-1.419 3.556-4.257V36h2.741zm12.678-.98v7.237h-2.629v-6.995c0-2.129-.9-2.966-2.375-2.966s-2.67 1.15-2.67 3.406v6.555h-2.629v-11.82h2.488v1.504a4.2 4.2 0 0 1 3.5-1.816c2.656 0 4.216 1.632 4.216 4.867zm2.164 7.237v-11.82h2.586v11.82zm0-14.033V36h2.586v2.54zm7.492 14.033-4.09-11.82h2.81l1.519 4.825c.548 1.717 1.04 3.42 1.503 5.165a94 94 0 0 1 1.504-5.165l1.518-4.825h2.741l-4.076 11.82h-3.43zm9.824-7.123h5.931a2.97 2.97 0 0 0-.814-2.19 2.9 2.9 0 0 0-2.137-.903c-1.588 0-2.74 1.05-2.98 3.093m5.72 3.561h2.7c-.6 2.469-2.89 4.13-5.398 3.917-3.57 0-5.622-2.583-5.622-6.4 0-3.49 2.066-6.13 5.622-6.13 2.484-.106 4.691 1.586 5.257 4.03a9.6 9.6 0 0 1 .323 2.767h-8.602c.099 2.682 1.406 3.775 3.064 3.775a2.505 2.505 0 0 0 2.657-1.959zm11.189-8.3v2.341a5.4 5.4 0 0 0-.928-.085c-2.094 0-3.247 1.419-3.247 3.817v5.789h-2.628v-11.82h2.445V42.5a3.7 3.7 0 0 1 3.346-1.902q.49.006.97.114zm10.007 3.717h-2.544c0-1.419-.83-2.085-2.235-2.085s-1.94.525-1.94 1.418c0 .894.816 1.235 2.657 1.703 2.136.554 4.427 1.064 4.427 3.888 0 2.143-1.897 3.604-4.919 3.604s-5.046-1.419-5.06-4.257h2.67c0 1.42.872 2.256 2.446 2.256 1.335 0 2.123-.581 2.123-1.419 0-1.206-.928-1.418-2.952-1.958-2.024-.539-3.992-.979-3.992-3.632 0-2.1 1.842-3.547 4.596-3.547 2.966 0 4.723 1.419 4.751 4.03h-.028zm1.925 8.145v-11.82h2.629v11.82zm0-14.033V36h2.629v2.54zm10.556 11.905v2.071a5.8 5.8 0 0 1-1.406.199c-2.46 0-3.542-1.05-3.542-3.633v-6.3h-1.967v-2.029h1.967v-2.951h2.629v2.951h2.277v2.03h-2.277v5.916c0 1.32.435 1.86 1.588 1.86.27-.003.54-.04.801-.114zm7.28 2.653C253.42 56.092 252.127 57 249.4 57c-.44 0-.879-.053-1.307-.156v-2.171c.355.114.725.171 1.096.17 1.406 0 2.067-.539 2.615-2.17l-4.287-11.92h2.811l2.923 8.798 3.022-8.798H259zM11 36h13v5H11zm23 5v19h-5V36h18v5zm19-5 5 .056V51.53c0 7.551-3.055 14.793-8.494 20.132C44.068 77.001 36.691 80 29 80v-5c6.302-.004 12.343-2.643 16.794-7.023 4.45-4.38 7.217-10.317 7.206-16.504zM24 5.298C13.083 7.717 5.337 17.153 5.333 28.038V41H0V28.038C.008 14.292 10.097 2.505 24 0z"></path>
  </svg>
);

const BackgroundPage = () => {
  return (
    <div className="min-h-screen bg-background font-(--open-sans)">
      {/* Top Header Bar */}
      <header
        className="bg-(--primary) text-white"
        style={{ boxShadow: "0px 5px 20px -4px rgba(110, 93, 147, 0.1)" }}
      >
        {/* Logo and Navigation */}
        <div className="max-w-323.75 mx-auto px-4 flex items-center justify-between h-14 sm:h-14.75 gap-2">
          <TAMKLogo />

          {/* Top nav links — icons always visible, text hidden on small screens */}
          <nav className="flex items-center gap-3 sm:gap-5 text-sm shrink-0">
            <a
              href="#"
              className="flex items-center gap-1 hover:text-(--primary-muted) transition-colors font-medium"
            >
              <Globe className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">Suomeksi</span>
            </a>
            <a
              href="#"
              className="flex items-center gap-1 hover:text-(--primary-muted) transition-colors font-medium"
            >
              <ArrowRight className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden lg:inline">
                Tampere University Student's Guide
              </span>
            </a>
            <a
              href="#"
              className="flex items-center gap-1 hover:text-(--primary-muted) transition-colors font-medium"
            >
              <User className="w-4.5 h-4.5 shrink-0" />
              <span className="hidden md:inline">Log in to the intranet</span>
            </a>
          </nav>
        </div>

        {/* Purple sub-header */}
        <div className="bg-(--primary-dark) text-white">
          <div className="flex items-center max-w-323.75 mx-auto px-4 py-3 h-12 sm:h-14.75">
            <span className="font-semibold text-base sm:text-lg tracking-wide">
              TAMK Student's Guide
            </span>
          </div>
        </div>

        {/* Navigation bar */}
        <nav className="bg-white text-(--primary)">
          <div className="max-w-323.75 mx-auto px-4 min-h-12 sm:h-14.75 flex items-center justify-between flex-wrap gap-y-1 py-2 sm:py-0">
            <div className="flex gap-4 sm:gap-10 flex-wrap">
              <a
                href="#"
                className="text-sm sm:text-[16px] px-1 sm:px-1.25 py-2 sm:py-4.25 font-semibold text-primary border-b-[3px] border-primary"
              >
                Instructions for students
              </a>
              <a
                href="#"
                className="text-sm sm:text-[16px] px-1 sm:px-1.25 py-2 sm:py-4.25 text-muted-foreground hover:text-primary font-semibold flex items-center gap-1 transition-colors"
              >
                <ExternalLink className="w-4 h-4 shrink-0" />
                <span className="hidden sm:inline">
                  Curricula and course offerings
                </span>
                <span className="sm:hidden">Curricula</span>
              </a>
            </div>
            <button className="flex items-center gap-2 text-sm sm:text-[16px] font-semibold text-foreground hover:text-(--primary-light) py-2 sm:py-4.25 transition-colors">
              <Search className="w-5 h-5 sm:w-6 sm:h-6" />
              Search
            </button>
          </div>
        </nav>
      </header>

      {/* Hero Banner */}
      <div className="relative max-w-323.75 mx-auto px-4 mt-4 sm:mt-7.5">
        <div className="relative h-36 sm:h-44 md:h-50 overflow-hidden">
          <img
            src="/images/good-to-know.jpg"
            alt="Students at TAMK"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-linear-to-r from-transparent via-transparent to-primary/20" />
        </div>
        {/* Purple label — stacks below on mobile, overlaps on sm+ */}
        <div
          className="
          bg-(--primary) text-white font-bold
          flex items-center justify-center sm:justify-start
          px-4 sm:px-8 md:px-15
          py-3 sm:py-4 md:py-6
          text-base sm:text-lg md:text-2xl
          w-full sm:w-auto
          sm:absolute sm:bottom-0 sm:right-4
          sm:rounded-tl-[20px]
        "
        >
          Tampere University of Applied Sciences
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-323.75 mx-auto px-4 py-8 sm:py-12">
        <div className="flex flex-col lg:flex-row gap-8 lg:gap-10">
          {/* Left: Title + Description */}
          <div className="flex-1 text-[#333333]">
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-bold my-4 sm:my-6">
              Instructions for students
            </h1>
            <p className="text-base leading-relaxed max-w-2xl">
              The Student's Guide brings together essential information and
              guidance to support the student's journey from registration to
              graduation. It also provides a link to Study Guide, which includes
              curricula and course offerings.
            </p>
          </div>

          {/* Right: Studies sidebar — full width on mobile */}
          <aside className="shrink-0 w-full lg:w-auto">
            <div className="bg-[#E1E5F4] p-6 sm:p-8 lg:w-102.5">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                Studies
              </h2>
              <div className="space-y-3">
                <a
                  href="#"
                  className="flex items-center gap-2 text-(--primary) font-bold text-sm hover:underline"
                >
                  <ArrowRight className="w-4 h-4 shrink-0" />
                  Study Guide
                </a>
                <a
                  href="#"
                  className="flex items-center gap-2 text-(--primary) font-bold text-sm hover:underline"
                >
                  <ArrowRight className="w-4 h-4 shrink-0" />
                  Students' desktop Pakki (login required)
                </a>
              </div>
            </div>
          </aside>
        </div>

        {/* Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-7 mt-10 sm:mt-15">
          {cards.map((card) => (
            <a
              key={card.title}
              href="#"
              className="group relative block overflow-hidden aspect-3/2 hover:shadow-lg transition-shadow"
            >
              <img
                src={card.image}
                alt={card.title}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
              <div className="absolute bottom-0 left-0 right-0 min-h-17 p-3 sm:p-4 flex items-center gap-2 sm:gap-3 bg-[rgba(47,40,89,0.85)]">
                <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 text-white shrink-0" />
                <span className="text-sm sm:text-[15px] font-bold text-white leading-tight group-hover:underline">
                  {card.title}
                </span>
              </div>
            </a>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-black text-white py-12 sm:py-16 md:py-20 px-4 sm:px-8 md:px-16 lg:px-30 mt-8 sm:mt-12">
        <div className="max-w-323.75 mx-auto">
          <div className="flex flex-col md:flex-row gap-10 md:gap-16 lg:gap-30">
            {/* Left: Logo + description */}
            <div className="w-full md:w-1/2">
              <TAMKLogo />
              <p className="text-sm sm:text-[16px] mt-8 leading-7 sm:leading-8">
                Tampere University (TAU) and Tampere University of Applied
                Sciences (TAMK) constitute the Tampere Universities community
                (TUNI). Our areas of priority in research and education are
                technology, health and society.
                <br />
                <br />
                Tampere University: +358 (0)294 5211
                <br />
                Tampere University of Applied Sciences : +358 (0)294 5222
              </p>
            </div>

            {/* Right: Footer links */}
            <div className="w-full md:w-1/2">
              {footerLinks.map((link) => (
                <a
                  key={link.title}
                  href={link.href}
                  className="transition-colors duration-200 w-full py-2 sm:py-2.5 px-3 sm:px-4 flex items-start gap-2 font-bold text-base sm:text-lg border border-transparent hover:border-white"
                >
                  <ArrowRight className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 mt-1" />
                  {link.title}
                </a>
              ))}
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default BackgroundPage;
