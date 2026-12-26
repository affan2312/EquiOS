import React, { useEffect, useReducer } from 'react';

export const initialState = {
  isAuthenticated: false,
  user: null,
  search: null,
};

export const reducer = (state, action) => {
  switch (action.type) {
    case 'LOGIN':
      localStorage.setItem('user', JSON.stringify(action.payload.user));
      localStorage.setItem('accessToken', action.payload.accessToken);
      localStorage.setItem('refreshToken', action.payload.refreshToken);
      sessionStorage.setItem('authInProgress', 'true');
      if(action?.payload?.user_relation){
        localStorage.setItem('user_relation', JSON.stringify(action?.payload?.user_relation));
      }
      return {
        ...state,
        isAuthenticated: true,
        user: action.payload.user,
        search: action.payload.search,
        programSearch: action.payload.programSearch,
      };
    case 'LOGOUT':
      localStorage.clear();
      return {
        ...state,
        isAuthenticated: false,
        user: null,
        search: null,
        programSearch: null,
      };
    default:
      return state;
  }
};

export const AuthContext = React.createContext();

export const AuthContextProvider = (props) => {
  const [state, dispatch] = useReducer(reducer, {
    ...initialState,
    isAuthenticated: !!localStorage.getItem('accessToken')
  });

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem('user'));
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    
    if (user && accessToken && refreshToken) {
      dispatch({
        type: 'LOGIN',
        payload: {
          user,
          accessToken,
          refreshToken
        },
      });
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        state,
        dispatch,
      }}
    >
      {props.children}
    </AuthContext.Provider>
  );
};