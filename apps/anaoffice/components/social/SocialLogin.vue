<template>
    <div className="social">
        <div className="ns-divider"><span>ou</span></div>
        <div className="btn-social-google">
            <div className="btn-google" onClick={signInGoogle}>
                <a href="#" className="logo-google">
                    <img src="/icons/google.png" width={20} height={20} alt="" />
                </a>
                <span>Entrar com o Google</span>
            </div>
        </div>
    </div>
</template>

<style>
@use '@/assets/styles/_app-variables' as av;
@use '@/assets/styles/_app-mixins'    as mx;

@layer components {
    
    .social
    {
        margin-top: 20px;
        display: flex;
        flex-direction: column;
    }
    .social > div:first-of-type{
        border-top:2px solid #84828244;
        text-align: center;
    }
    .social > div > span{
        position: absolute;
        font-size: 10px;
        margin-top: -12px;
        margin-left: -20px;
        text-align: center;
        text-transform: uppercase;
        background: #fff;
        padding: 5px 10px;
    }

    .btn-social-google
    {
        margin-top: 20px;
    }

    .btn-google{
        background: #fff;
        border:1px solid #e8e8e8;
        display: flex;
        border-radius: 6px;
        height: 40px;
        width: 65%;
        margin: auto;
        &:hover{
            opacity: 0.8;
            border-color:#771717
        }
    }
    .btn-google img{
        width: 27px;
        height: 25px;
        margin-top: 2px;
    }

    .btn-google span{
        margin: auto;
        margin-left: -20px;
    }
}
</style>